import { setVideoFrame } from "./video-frames";

/**
 * The canvas each video object is shown through in the editor, by object id. The play surface draws it like an image, and
 * the editor's playback copies the decoded frame for the current moment onto it.
 */
const canvases = new Map<string, HTMLCanvasElement>();

export function displayCanvas(id: string): HTMLCanvasElement {
  const known = canvases.get(id);
  if (known) return known;
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  canvases.set(id, canvas);
  // The play surface paints videos with the painter an export uses, which reads the frame from here.
  setVideoFrame(id, canvas);
  return canvas;
}

/** The canvas of video `id` if one was made; unlike `displayCanvas` it makes none. */
export const peekDisplayCanvas = (id: string) => canvases.get(id);

/** Gives the canvas's memory back; Safari counts canvas memory and refuses new canvases past its limit. */
export function releaseDisplayCanvas(id: string) {
  const canvas = canvases.get(id);
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
  canvases.delete(id);
  setVideoFrame(id, null);
}

let frames = 0;

/** A decoder put a new frame on a display canvas. */
export const markVideoFrame = () => {
  frames++;
};

/** How many frames have arrived: the play surface paints again only when this moved. */
export const videoFrameCount = () => frames;
