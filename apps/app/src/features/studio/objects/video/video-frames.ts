/**
 * The picture each video object shows right now, by object id. Decoding a frame takes time and painting cannot
 * wait, so whoever drives the time (the editor's playback, an export) puts the frame here first and the painter
 * only reads it. It has no DOM, so a worker can use it.
 */
const frames = new Map<string, CanvasImageSource>();

export const setVideoFrame = (id: string, image: CanvasImageSource | null) => {
  if (image) frames.set(id, image);
  else frames.delete(id);
};

export const videoFrame = (id: string): CanvasImageSource | undefined =>
  frames.get(id);
