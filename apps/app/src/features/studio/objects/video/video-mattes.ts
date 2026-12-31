import type { SubjectMask } from "@perpix/caption-renderer";

/**
 * The people in each video object's current picture, by object id, as a picture whose alpha is the mask. Like
 * `video-frames`, whoever drives the time puts the matte here first and the painter only reads it. It has no
 * DOM, so a worker can use it.
 */
const mattes = new Map<string, CanvasImageSource>();

export const setVideoMatte = (id: string, matte: CanvasImageSource | null) => {
  if (matte) mattes.set(id, matte);
  else mattes.delete(id);
};

export const videoMatte = (id: string): CanvasImageSource | undefined =>
  mattes.get(id);

export type { SubjectMask };
