import { maskToImage, type SubjectMask } from "@perpix/caption-renderer";

import type { DesignObject } from "../objects/registry";
import {
  markVideoFrame,
  peekDisplayCanvas,
} from "../objects/video/video-display";
import { setVideoMatte } from "../objects/video/video-mattes";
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
  return () => listeners.delete(listener);
};
export const isMatteBusy = () => busy.size > 0;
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

/** A new picture of video `id` is on its display canvas. */
export const onVideoFrame = (id: string, canvas: HTMLCanvasElement) => {
  if (!targets.has(id)) return;
  if (busy.has(id)) waiting.set(id, canvas);
  else void run(id, canvas);
};

/** The videos some object stands behind; the others are not analysed, and the model is not even loaded until one is. */
export const setMatteTargets = (objects: readonly DesignObject[]) => {
  const next = new Set(
    objects.flatMap((object) => (object.behind ? [object.behind.videoId] : [])),
  );
  for (const id of targets) if (!next.has(id)) setVideoMatte(id, null);
  const added = [...next].filter((id) => !targets.has(id));
  targets = next;
  // A video that is paused sends no new picture, so the one on screen is analysed now.
  for (const id of added) {
    const canvas = peekDisplayCanvas(id);
    if (canvas) onVideoFrame(id, canvas);
  }
  if (next.size === 0 && worker) {
    worker.terminate();
    worker = null;
    asked.clear();
  }
};
