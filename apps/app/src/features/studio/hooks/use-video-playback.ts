import type { MediaFile } from "../storage/media-file";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { audioSignature } from "../model/audio-signature";
import { straightClips, stretchStart } from "../model/skips";
import { isVisibleAt } from "../model/timeline";
import type { DesignObject } from "../objects/registry";
import {
  displayCanvas,
  markVideoFrame,
  releaseDisplayCanvas,
  showVideoElement,
} from "../objects/video/video-display";
import { mediaTimeAt, type VideoObject } from "../objects/video/video-model";
import { AudioPlayback, type AudioClip } from "../services/audio-playback";
import {
  onVideoFrame,
  readsVideoCanvas,
  registerMatteSource,
} from "../services/matte-host";
import {
  markUnsupported,
  mediaVersion,
  pruneMedia,
  resolveMedia,
  subscribeMedia,
} from "../services/video-media";
import { ensureDenoised, loadDenoised } from "../services/denoise-media";
import { swapsToProxy } from "../model/proxy-swap";
import {
  ensureProxy,
  hasProxy,
  holdProxyWork,
  loadProxy,
} from "../services/proxy-media";
import { recordFrame, recordProxyUse } from "../services/playback-stats";
import { reportPlayback, reportTier } from "../services/playback-telemetry";
import { decodesInWorker, deviceTier } from "../services/engine-capability";
import type { PreviewSession } from "../services/preview-session";
import { VideoSession } from "../services/video-session";
import { WorkerVideoSession } from "../services/worker-video-session";
import { FallbackVideoSession } from "../services/fallback-video-session";
import {
  NativeVideoSession,
  wantsNativePlayback,
} from "../services/native-video-session";
import { usePlaybackRate, usePlaying, type Playhead } from "./use-playhead";

interface Entry {
  session: PreviewSession;
  mediaId: string;
  /** The original, which the sound is played from. */
  file: MediaFile;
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
  /** Called whenever a video decoded a new frame so the surface repaints. */
  onFrame?: () => void;
}

/** The decoder-based session: a Worker where Chromium allows it, the main thread elsewhere. */
const DecodedSession = () =>
  decodesInWorker() ? WorkerVideoSession : VideoSession;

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
  onFrame,
}: Input) {
  const videos = useMemo(() => objects.filter(isVideo), [objects]);
  const sessions = useRef(new Map<string, Entry>());
  const onFrameRef = useRef(onFrame);
  useLayoutEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);
  const [opened, setOpened] = useState(0);
  const [audio] = useState(() => new AudioPlayback());
  const media = useSyncExternalStore(subscribeMedia, mediaVersion);
  const [proxyReady, setProxyReady] = useState(0);
  const playing = usePlaying(playhead);
  // The sound of each video that plays without its noise, by object id; the others play from their own file.
  const sounds = useRef(new Map<string, MediaFile>());
  const [soundVersion, setSoundVersion] = useState(0);
  const latest = useRef({ videos, timed, duration });
  useLayoutEffect(() => {
    latest.current = { videos, timed, duration };
  });

  // Once per design, when the editor opens: the copies of videos it no longer has go.
  useEffect(() => {
    const inUse = new Set(latest.current.videos.map((video) => video.mediaId));
    void pruneMedia(designId, inUse).catch(() => {});
  }, [designId]);

  // The clean sound of the videos that ask for it. One that is not on the device yet is made in the background and
  // the original plays until it is there; a video that no longer asks for it goes back to its own sound.
  const wantedSounds = videos
    .map((video) => `${video.id}:${video.mediaId}:${video.denoise ? 1 : 0}`)
    .join("|");
  useEffect(() => {
    let cancelled = false;
    const present = new Set(videos.map((video) => video.id));
    let changed = false;
    for (const id of sounds.current.keys()) {
      const video = videos.find((candidate) => candidate.id === id);
      if (!present.has(id) || !video?.denoise) {
        sounds.current.delete(id);
        changed = true;
      }
    }
    const found = (id: string, file: MediaFile | null) => {
      if (cancelled || !file) return;
      sounds.current.set(id, file);
      setSoundVersion((count) => count + 1);
    };
    for (const video of videos) {
      if (!video.denoise || sounds.current.has(video.id)) continue;
      void loadDenoised(designId, video.mediaId)
        .then(async (clean) => {
          if (clean) return clean;
          const file = await resolveMedia(designId, video);
          return file ? ensureDenoised(designId, video.mediaId, file) : null;
        })
        .then((clean) => found(video.id, clean))
        .catch(() => {});
    }
    if (changed) setSoundVersion((count) => count + 1);
    return () => {
      cancelled = true;
    };
    // The videos are named by `wantedSounds`; anything else about them does not change their sound.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designId, wantedSounds]);

  // A session for each video whose file is here; a video that went away, or whose file changed, lets its go.
  useEffect(() => {
    let cancelled = false;
    const wanted = new Map(videos.map((video) => [video.id, video]));
    for (const [id, entry] of sessions.current) {
      const same = wanted.get(id)?.mediaId === entry.mediaId;
      // The preview copy takes over at the next pause, never under a playing sound.
      const stale = swapsToProxy({
        fromProxy: entry.proxy,
        proxyReady: hasProxy(designId, entry.mediaId),
        playing,
      });
      if (same && !stale) continue;
      entry.session.dispose();
      sessions.current.delete(id);
      // A session made again for the copy keeps the frame on screen until its own first frame.
      if (!same) releaseDisplayCanvas(id);
    }
    const redraw = () => {
      recordFrame();
      markVideoFrame();
      onFrameRef.current?.();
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
          reportTier();
          recordProxyUse(Boolean(proxy));
          const source = proxy ?? file;
          const draw = () => {
            redraw();
            const { videos: current, timed: following } = latest.current;
            const shown = current.find((item) => item.id === video.id) ?? video;
            const at = following
              ? mediaTimeAt(shown, playhead.time)
              : mediaTimeAt(shown, shown.start);
            onVideoFrame(video.id, canvas, at);
          };
          registerMatteSource(video.id, designId, video.mediaId, source);
          const unsupported = () => markUnsupported(designId, video.mediaId);
          const decoded = (onError: () => void) =>
            new (DecodedSession())(
              source,
              canvas,
              draw,
              onError,
              reportPlayback,
            );
          // The browser's own player first; a file it cannot play falls back to decoding the frames ourselves.
          const session = wantsNativePlayback()
            ? new FallbackVideoSession(
                (onError) =>
                  new NativeVideoSession(
                    source,
                    canvas,
                    draw,
                    onError,
                    reportPlayback,
                    {
                      // The surface uploads the element's frames itself; the canvas copy is for the masks only.
                      onElement: (element) => {
                        showVideoElement(video.id, element);
                        redraw();
                      },
                      copyFrames: () => readsVideoCanvas(video.id),
                    },
                  ),
                decoded,
                unsupported,
              )
            : decoded(unsupported);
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
  }, [designId, videos, media, proxyReady, playing]);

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
          void entry.session.seek(mediaTimeAt(video, video.start));
        } else {
          const at = mediaTimeAt(video, time);
          if (playhead.playing) {
            const from = stretchStart(video.skips, at);
            void entry.session.play(at, playhead.rate, from);
          } else void entry.session.seek(at);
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
        const file = sounds.current.get(video.id) ?? entry.file;
        return straightClips(video).map(
          ({ start, duration, offset, volume, fadeIn, fadeOut }) => ({
            fadeIn,
            fadeOut,
            start,
            duration,
            offset,
            volume,
            file,
          }),
        );
      }),
    [],
  );

  useEffect(() => {
    // Runs in the same task as the tap on play, which iOS needs to let the sound start.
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

  // An edit that changes the sound (timing, file, volume) or speed while playing starts it again from the clock.
  const sound = audioSignature(videos);
  const rate = usePlaybackRate(playhead);
  useEffect(() => {
    if (!playhead.playing || playhead.silent) return;
    audio.start(clips(), playhead.time, rate);
    playhead.clock = () => audio.time();
  }, [sound, opened, soundVersion, rate, playhead, audio, clips]);
}
