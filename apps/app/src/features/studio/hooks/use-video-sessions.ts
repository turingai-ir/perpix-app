import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

import { swapsToProxy } from "../model/proxy-swap";
import {
  displayCanvas,
  markVideoFrame,
  releaseDisplayCanvas,
  showVideoElement,
} from "../objects/video/video-display";
import { mediaTimeAt, type VideoObject } from "../objects/video/video-model";
import { decodesInWorker } from "../services/engine-capability";
import { FallbackVideoSession } from "../services/fallback-video-session";
import {
  onVideoFrame,
  readsVideoCanvas,
  registerMatteSource,
} from "../services/matte-host";
import {
  NativeVideoSession,
  wantsNativePlayback,
} from "../services/native-video-session";
import { recordFrame, recordProxyUse } from "../services/playback-stats";
import { reportPlayback, reportTier } from "../services/playback-telemetry";
import type { PreviewSession } from "../services/preview-session";
import { ensureProxy, hasProxy, loadProxy } from "../services/proxy-media";
import {
  markUnsupported,
  mediaVersion,
  resolveMedia,
  subscribeMedia,
} from "../services/video-media";
import { VideoSession } from "../services/video-session";
import { WorkerVideoSession } from "../services/worker-video-session";
import type { MediaFile } from "../storage/media-file";
import type { Playhead } from "./use-playhead";

export interface VideoSessionEntry {
  session: PreviewSession;
  mediaId: string;
  /** The original file, which audio is always played from. */
  file: MediaFile;
  /** Whether this session decodes the smaller preview copy instead of the original. */
  proxy: boolean;
  decoding: boolean;
  lastShown: number;
}

const decodedSessionCtor = () =>
  decodesInWorker() ? WorkerVideoSession : VideoSession;

interface VideoSessionsInput {
  designId: string;
  videos: readonly VideoObject[];
  playhead: Playhead;
  playing: boolean;
  latest: RefObject<{
    videos: readonly VideoObject[];
    timed: boolean;
    duration: number;
  }>;
  onFrameRef: RefObject<(() => void) | undefined>;
}

/**
 * Manages preview decoder sessions (native `<video>` with decoder fallback)
 * and transparent proxy swapping while paused.
 */
export function useVideoSessions({
  designId,
  videos,
  playhead,
  playing,
  latest,
  onFrameRef,
}: VideoSessionsInput) {
  const sessions = useRef(new Map<string, VideoSessionEntry>());
  const [opened, setOpened] = useState(0);
  const [proxyReady, setProxyReady] = useState(0);
  const media = useSyncExternalStore(subscribeMedia, mediaVersion);

  useEffect(() => {
    let cancelled = false;
    const wanted = new Map(videos.map((video) => [video.id, video]));

    for (const [id, entry] of sessions.current) {
      const same = wanted.get(id)?.mediaId === entry.mediaId;
      // Preview proxy takes over at the next pause, never mid-playback.
      const stale = swapsToProxy({
        fromProxy: entry.proxy,
        proxyReady: hasProxy(designId, entry.mediaId),
        playing,
      });
      if (same && !stale) continue;
      entry.session.dispose();
      sessions.current.delete(id);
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
            new (decodedSessionCtor())(
              source,
              canvas,
              draw,
              onError,
              reportPlayback,
            );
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
  }, [designId, videos, media, proxyReady, playing, playhead, latest, onFrameRef]);

  useEffect(() => {
    const entries = sessions.current;
    return () => {
      for (const [id, entry] of entries) {
        entry.session.dispose();
        releaseDisplayCanvas(id);
      }
      entries.clear();
    };
  }, []);

  return { sessions, opened };
}
