import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import type Konva from "konva";

import { audioSignature } from "../model/audio-signature";
import { isVisibleAt } from "../model/timeline";
import type { DesignObject } from "../objects/registry";
import {
  displayCanvas,
  markVideoFrame,
  releaseDisplayCanvas,
} from "../objects/video/video-display";
import { mediaTimeAt, type VideoObject } from "../objects/video/video-model";
import { AudioPlayback, type AudioClip } from "../services/audio-playback";
import {
  markUnsupported,
  mediaVersion,
  pruneMedia,
  resolveMedia,
  subscribeMedia,
} from "../services/video-media";
import { ensureProxy, hasProxy, loadProxy } from "../services/proxy-media";
import { recordFrame, recordProxyUse } from "../services/playback-stats";
import { reportPlayback, reportTier } from "../services/playback-telemetry";
import { decodesInWorker, deviceTier } from "../services/engine-capability";
import type { PreviewSession } from "../services/preview-session";
import { VideoSession } from "../services/video-session";
import { WorkerVideoSession } from "../services/worker-video-session";
import type { Playhead } from "./use-playhead";

interface Entry {
  session: PreviewSession;
  mediaId: string;
  /** The original, which the sound is played from. */
  file: Blob;
  /** The session decodes the small preview copy, not the original. */
  proxy: boolean;
  decoding: boolean;
  lastShown: number;
}

interface Input {
  designId: string;
  objects: readonly DesignObject[];
  /** The editor's playhead, which also plays while the timeline is closed (a preview). */
  playhead: Playhead;
  /** Whether the canvas follows the playhead; when it does not, each video shows the first frame of its clip. */
  timed: boolean;
  duration: number;
  layerRef: RefObject<Konva.Layer | null>;
  /** The play surface shows the design, so a new frame must not redraw the sleeping stage. */
  surface?: boolean;
}

const isVideo = (object: DesignObject): object is VideoObject =>
  object.kind === "video";

/**
 * Plays the videos on the canvas: each one's file is found on the device, its frames are decoded for the
 * playhead's moment, and while the design plays their sound is mixed and the playhead follows the sound's clock.
 */
export function useVideoPlayback({
  designId,
  objects,
  playhead,
  timed,
  duration,
  layerRef,
  surface = false,
}: Input) {
  const videos = useMemo(() => objects.filter(isVideo), [objects]);
  const sessions = useRef(new Map<string, Entry>());
  const surfaceRef = useRef(surface);
  useLayoutEffect(() => {
    surfaceRef.current = surface;
  }, [surface]);
  const [opened, setOpened] = useState(0);
  const [audio] = useState(() => new AudioPlayback());
  const media = useSyncExternalStore(subscribeMedia, mediaVersion);
  const [proxyReady, setProxyReady] = useState(0);
  const latest = useRef({ videos, timed, duration });
  useLayoutEffect(() => {
    latest.current = { videos, timed, duration };
  });

  // Once per design, when the editor opens: the copies of videos it no longer has go.
  useEffect(() => {
    const inUse = new Set(latest.current.videos.map((video) => video.mediaId));
    void pruneMedia(designId, inUse).catch(() => {});
  }, [designId]);

  // A session for each video whose file is here; a video that went away, or whose file changed, lets its go.
  useEffect(() => {
    let cancelled = false;
    const wanted = new Map(videos.map((video) => [video.id, video]));
    for (const [id, entry] of sessions.current) {
      const stale = !entry.proxy && hasProxy(designId, entry.mediaId);
      if (wanted.get(id)?.mediaId === entry.mediaId && !stale) continue;
      entry.session.dispose();
      sessions.current.delete(id);
      releaseDisplayCanvas(id);
    }
    const redraw = () => {
      recordFrame();
      markVideoFrame();
      // The play surface paints the frame; the stage sleeps while it is shown.
      if (!surfaceRef.current) layerRef.current?.batchDraw();
    };
    for (const video of videos) {
      if (sessions.current.has(video.id)) continue;
      void resolveMedia(designId, video)
        .then(async (file) => {
          if (!file) return;
          const proxy = await loadProxy(designId, video.mediaId);
          if (!proxy) {
            // Previewing the original until the small copy is ready; the session is then made again from it.
            void ensureProxy(designId, video.mediaId, file).then(
              (made) => made && setProxyReady((count) => count + 1),
            );
          }
          return { file, proxy };
        })
        .then((found) => {
          if (!found || cancelled || sessions.current.has(video.id)) return;
          const { file, proxy } = found;
          const canvas = displayCanvas(video.id);
          const Session = decodesInWorker() ? WorkerVideoSession : VideoSession;
          reportTier();
          recordProxyUse(Boolean(proxy));
          const session = new Session(
            proxy ?? file,
            canvas,
            redraw,
            () => markUnsupported(designId, video.mediaId),
            reportPlayback,
          );
          sessions.current.set(video.id, {
            session,
            mediaId: video.mediaId,
            file,
            proxy: Boolean(proxy),
            decoding: false,
            lastShown: 0,
          });
          setOpened((count) => count + 1);
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [designId, videos, media, proxyReady, layerRef]);

  useEffect(() => {
    const entries = sessions.current;
    return () => {
      for (const [id, entry] of entries) {
        entry.session.dispose();
        releaseDisplayCanvas(id);
      }
      entries.clear();
      audio.dispose();
    };
  }, [audio]);

  const showTick = useRef(0);

  // Both read what they need from `latest`, so they stay the same functions across edits: an edit while the
  // design plays must not tear the audio down.
  const show = useCallback(
    (time: number) => {
      const {
        videos: current,
        timed: following,
        duration: total,
      } = latest.current;
      const limit = deviceTier().maxDecoders;
      const active: Array<{ entry: Entry; visible: boolean }> = [];
      for (const video of current) {
        const entry = sessions.current.get(video.id);
        if (!entry) continue;
        const visible = !following || isVisibleAt(video, time, total);
        if (!visible) {
          // Not on screen now: its decoder is not needed, and a phone allows only a few at once.
          if (entry.decoding) {
            entry.session.release();
            entry.decoding = false;
          }
          continue;
        }
        active.push({ entry, visible });
      }
      // Enforce the hardware decoder budget: oldest visible clips give up their decoders if above cap.
      let decodingCount = [...sessions.current.values()].filter(
        (item) => item.decoding,
      ).length;
      if (active.length > limit) {
        active.sort((a, b) => b.entry.lastShown - a.entry.lastShown);
      }
      const allowed = active.slice(0, limit);
      const allowedSet = new Set(allowed.map((item) => item.entry));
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
          void entry.session.seek(video.offset);
        } else {
          const at = mediaTimeAt(video, time);
          if (playhead.playing) void entry.session.play(at);
          else void entry.session.seek(at);
        }
      }
    },
    [playhead],
  );
  const clips = useCallback(
    (): AudioClip[] =>
      latest.current.videos.flatMap((video) => {
        const entry = sessions.current.get(video.id);
        if (!entry || !video.hasAudio) return [];
        return [{ ...video, file: entry.file }];
      }),
    [],
  );

  useEffect(() => {
    // Runs in the same task as the tap on play, which iOS needs to let the sound start.
    const onState = () => {
      if (playhead.playing) {
        audio.start(clips(), playhead.time);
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
      audio.stop();
      playhead.clock = null;
    };
  }, [playhead, audio, show, clips, opened]);

  // A page in the background loses its decoders and, on iOS, its sound: playing stops there, and coming back
  // shows the frame again, which builds the decoders again if they were taken.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) playhead.pause();
      else show(playhead.time);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playhead, show]);

  // After an edit the picture follows the time at once.
  useEffect(() => {
    show(playhead.time);
  }, [playhead, show, videos, timed, opened]);

  // An edit that changes the sound (timing, file, volume) while playing starts it again from the clock.
  const sound = audioSignature(videos);
  useEffect(() => {
    if (!playhead.playing) return;
    audio.start(clips(), playhead.time);
    playhead.clock = () => audio.time();
  }, [sound, opened, playhead, audio, clips]);
}
