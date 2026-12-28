import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { audioSignature } from "../model/audio-signature";
import { straightClips, stretchStart } from "../model/skips";
import { isVisibleAt } from "../model/timeline";
import type { DesignObject } from "../objects/registry";
import { mediaTimeAt, type VideoObject } from "../objects/video/video-model";
import { AudioPlayback, type AudioClip } from "../services/audio-playback";
import { deviceTier } from "../services/engine-capability";
import { holdProxyWork } from "../services/proxy-media";
import { pruneMedia } from "../services/video-media";
import { useDenoisedSounds } from "./use-denoised-sounds";
import { usePlaybackRate, usePlaying, type Playhead } from "./use-playhead";
import { useVideoSessions } from "./use-video-sessions";

interface Input {
  designId: string;
  objects: readonly DesignObject[];
  /** The editor's playhead, which also plays while the timeline is closed (a preview). */
  playhead: Playhead;
  /** Whether the canvas follows the playhead; when it does not, each video shows the first frame of its clip. */
  timed: boolean;
  duration: number;
  /** Called whenever a video decoded a new frame so the surface repaints. */
  onFrame?: () => void;
}

const isVideo = (object: DesignObject): object is VideoObject =>
  object.kind === "video";

/**
 * Coordinates video decoder sessions, denoised audio tracks, decoder budget,
 * and clock sync between `AudioPlayback` and the editor's `playhead`.
 */
export function useVideoPlayback({
  designId,
  objects,
  playhead,
  timed,
  duration,
  onFrame,
}: Input) {
  const videos = useMemo(() => objects.filter(isVideo), [objects]);
  const onFrameRef = useRef(onFrame);
  useLayoutEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);
  const [audio] = useState(() => new AudioPlayback());
  const playing = usePlaying(playhead);
  const latest = useRef({ videos, timed, duration });
  useLayoutEffect(() => {
    latest.current = { videos, timed, duration };
  });

  // Once per design, when the editor opens: drop cached copies of removed videos.
  useEffect(() => {
    const inUse = new Set(latest.current.videos.map((video) => video.mediaId));
    void pruneMedia(designId, inUse).catch(() => {});
  }, [designId]);

  const { sounds, soundVersion } = useDenoisedSounds(designId, videos);
  const { sessions, opened } = useVideoSessions({
    designId,
    videos,
    playhead,
    playing,
    latest,
    onFrameRef,
  });

  useEffect(() => () => audio.dispose(), [audio]);

  const showTick = useRef(0);

  // Reads from `latest` so callbacks remain stable across edits while playing.
  const show = useCallback(
    (time: number) => {
      const {
        videos: current,
        timed: following,
        duration: total,
      } = latest.current;
      const limit = deviceTier().maxDecoders;
      const active: Array<{
        entry: NonNullable<ReturnType<typeof sessions.current.get>>;
      }> = [];

      for (const video of current) {
        const entry = sessions.current.get(video.id);
        if (!entry) continue;
        const visible = !following || isVisibleAt(video, time, total);
        if (!visible) {
          if (entry.decoding) {
            entry.session.release();
            entry.decoding = false;
          }
          continue;
        }
        active.push({ entry });
      }

      let decodingCount = 0;
      for (const item of sessions.current.values()) {
        if (item.decoding) decodingCount += 1;
      }
      if (active.length > limit) {
        active.sort((a, b) => b.entry.lastShown - a.entry.lastShown);
      }
      const allowedSet = new Set(
        active.slice(0, limit).map((item) => item.entry),
      );
      for (const entry of sessions.current.values()) {
        if (entry.decoding && !allowedSet.has(entry)) {
          entry.session.release();
          entry.decoding = false;
          decodingCount -= 1;
        }
      }
      for (const video of current) {
        const entry = sessions.current.get(video.id);
        if (!entry || !allowedSet.has(entry)) continue;
        entry.lastShown = ++showTick.current;
        if (!entry.decoding && decodingCount >= limit) continue;
        entry.decoding = true;
        if (!following) {
          void entry.session.seek(mediaTimeAt(video, video.start));
        } else {
          const at = mediaTimeAt(video, time);
          if (playhead.playing) {
            const from = stretchStart(video.skips, at);
            void entry.session.play(
              at,
              playhead.rate * (video.speed ?? 1),
              from,
            );
          } else {
            void entry.session.seek(at);
          }
        }
      }
    },
    [playhead, sessions],
  );

  const clips = useCallback(
    (): AudioClip[] =>
      latest.current.videos.flatMap((video) => {
        const entry = sessions.current.get(video.id);
        if (!entry || !video.hasAudio) return [];
        const file = sounds.current.get(video.id) ?? entry.file;
        return straightClips(video).map(
          ({
            start,
            duration: clipDuration,
            offset,
            volume,
            speed,
            fadeIn,
            fadeOut,
          }) => ({
            fadeIn,
            fadeOut,
            start,
            duration: clipDuration,
            offset,
            volume,
            speed,
            file,
          }),
        );
      }),
    [sessions, sounds],
  );

  useEffect(() => {
    // Runs in the same task as the tap on play, which iOS needs to let sound start.
    const onState = () => {
      holdProxyWork(playhead.playing);
      if (playhead.playing && !playhead.silent) {
        audio.start(clips(), playhead.time, playhead.rate);
        playhead.clock = () => audio.time();
      } else {
        audio.stop();
        playhead.clock = null;
      }
      show(playhead.time);
    };
    audio.whenInterrupted(playhead.pause);
    const stopTime = playhead.subscribe(show);
    const stopState = playhead.subscribeState(onState);
    return () => {
      stopTime();
      stopState();
      holdProxyWork(false);
      audio.stop();
      playhead.clock = null;
    };
  }, [playhead, audio, show, clips, opened]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) playhead.pause();
      else show(playhead.time);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playhead, show]);

  useEffect(() => {
    show(playhead.time);
  }, [playhead, show, videos, timed, opened]);

  const sound = audioSignature(videos);
  const rate = usePlaybackRate(playhead);
  useEffect(() => {
    if (!playhead.playing || playhead.silent) return;
    audio.start(clips(), playhead.time, rate);
    playhead.clock = () => audio.time();
  }, [sound, opened, soundVersion, rate, playhead, audio, clips]);
}
