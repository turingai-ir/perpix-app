import type { MediaFile } from "../storage/media-file";
import { maskToImage, type SubjectMask } from "@perpix/caption-renderer";

import { behindOf } from "../model/behind-subject";
import type { DesignObject } from "../objects/registry";
import {
  markVideoFrame,
  peekDisplayCanvas,
} from "../objects/video/video-display";
import { setVideoMatte } from "../objects/video/video-mattes";
import { setTrackPending, setVideoTrack } from "../objects/video/video-tracks";
import { maskAt } from "../matte/matte-track";
import {
  ensureMatte,
  isMatteBuilding,
  matteTrack,
  subscribeMatteBuilding,
} from "./matte-cache";
import type { MatteReply, MatteRequest } from "../workers/matte.worker";

/**
 * Finds the people in the pictures the editor shows, for the videos some object stands behind. It runs one
 * analysis per video at a time and always the newest picture: while one is being worked on, later pictures
 * replace each other, so a slow phone shows a slightly old matte instead of a growing queue.
 */
let worker: Worker | null = null;
let token = 0;
const asked = new Map<
  number,
  { resolve: (mask: SubjectMask) => void; reject: (error: Error) => void }
>();
let targets: ReadonlySet<string> = new Set();
const busy = new Set<string>();
const listeners = new Set<() => void>();

const changed = () => {
  for (const listener of listeners) listener();
};

/** For `useSyncExternalStore`: whether any picture is being analysed right now. */
export const subscribeMatteBusy = (listener: () => void) => {
  listeners.add(listener);
  const stopBuilding = subscribeMatteBuilding(listener);
  return () => {
    listeners.delete(listener);
    stopBuilding();
  };
};
export const isMatteBusy = () => busy.size > 0 || isMatteBuilding();

/** Where each video's file is, so its masks can be made in the background: video id to design, media and file. */
const sources = new Map<
  string,
  { designId: string; mediaId: string; file: MediaFile }
>();
const latestCanvas = new Map<string, HTMLCanvasElement>();
const latestTime = new Map<string, number>();

/** The masks of a whole video are looked up by time once they are made; until then pictures are analysed live. */
const fromTrack = (id: string, time: number): boolean => {
  const source = sources.get(id);
  const track = source && matteTrack(source.designId, source.mediaId);
  if (!track) return false;
  setVideoTrack(id, track);
  setVideoMatte(id, maskToImage(maskAt(track, time)));
  return true;
};

const buildTrack = (id: string) => {
  const source = sources.get(id);
  if (!source || !targets.has(id)) return;
  setTrackPending(id, true);
  void ensureMatte(source.designId, source.mediaId, source.file)
    .then((track) => {
      setTrackPending(id, false);
      if (!track || !targets.has(id)) return;
      fromTrack(id, latestTime.get(id) ?? 0);
      markVideoFrame();
    })
    .catch(() => {
      setTrackPending(id, false);
      markVideoFrame();
    });
};

/** Tells the host where video `id` is stored; if something already stands behind it, its masks are made now. */
export const registerMatteSource = (
  id: string,
  designId: string,
  mediaId: string,
  file: MediaFile,
) => {
  sources.set(id, { designId, mediaId, file });
  buildTrack(id);
};
const waiting = new Map<string, HTMLCanvasElement>();

const startWorker = (): Worker => {
  if (worker) return worker;
  worker = new Worker(new URL("../workers/matte.worker.ts", import.meta.url), {
    type: "module",
  });
  worker.onmessage = (event: MessageEvent<MatteReply>) => {
    const pending = asked.get(event.data.token);
    asked.delete(event.data.token);
    if ("error" in event.data) pending?.reject(new Error(event.data.error));
    else pending?.resolve(event.data.mask);
  };
  return worker;
};

const analyse = (frame: ImageBitmap): Promise<SubjectMask> =>
  new Promise((resolve, reject) => {
    token += 1;
    asked.set(token, { resolve, reject });
    const request: MatteRequest = { token, frame };
    startWorker().postMessage(request, { transfer: [frame] });
  });

const run = async (id: string, canvas: HTMLCanvasElement) => {
  busy.add(id);
  changed();
  try {
    const mask = await analyse(await createImageBitmap(canvas));
    if (targets.has(id)) {
      setVideoMatte(id, maskToImage(mask));
      // The surface paints again only when a frame arrives; a new matte is a reason to.
      markVideoFrame();
    }
  } catch {
    // The object stays in front of the video until a matte comes.
    setVideoMatte(id, null);
  } finally {
    busy.delete(id);
    changed();
    const next = waiting.get(id);
    waiting.delete(id);
    if (next && targets.has(id)) void run(id, next);
  }
};

/** Whether the people in video `id` are looked for, which reads its pictures from its display canvas. */
export const readsVideoCanvas = (id: string) => targets.has(id);

/** A new picture of video `id` is on its display canvas. */
export const onVideoFrame = (
  id: string,
  canvas: HTMLCanvasElement,
  /** Where in the video this picture is, in seconds; with it the made masks can be used. */
  time?: number,
) => {
  if (!targets.has(id)) return;
  latestCanvas.set(id, canvas);
  if (time !== undefined) {
    latestTime.set(id, time);
    if (fromTrack(id, time)) return;
  }
  if (busy.has(id)) waiting.set(id, canvas);
  else void run(id, canvas);
};

/** The videos some object stands behind; the others are not analysed, and the model is not even loaded until one is. */
export const setMatteTargets = (objects: readonly DesignObject[]) => {
  const next = new Set(
    objects.flatMap((object) =>
      behindOf(object) ? [behindOf(object)!.videoId] : [],
    ),
  );
  for (const id of targets) {
    if (next.has(id)) continue;
    setVideoMatte(id, null);
    setVideoTrack(id, null);
    setTrackPending(id, false);
  }
  const added = [...next].filter((id) => !targets.has(id));
  targets = next;
  // A video that is paused sends no new picture, so the one on screen is analysed now.
  for (const id of added) {
    const canvas = peekDisplayCanvas(id);
    if (canvas) onVideoFrame(id, canvas, latestTime.get(id));
    buildTrack(id);
  }
  if (next.size === 0 && worker) {
    worker.terminate();
    worker = null;
    asked.clear();
  }
};
