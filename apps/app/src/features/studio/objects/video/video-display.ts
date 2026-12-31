import { setVideoFrame } from "./video-frames";

/**
 * The canvas each video object is shown through in the editor, by object id. The play surface draws it like an image, and
 * the editor's playback copies the decoded frame for the current moment onto it.
 */
const canvases = new Map<string, HTMLCanvasElement>();
/** The `<video>` element shown in place of the canvas, by object id, while one plays the video. */
const elements = new Map<string, HTMLVideoElement>();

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

/**
 * Shows video `id` through `element` itself, so its frames go to the screen without a copy onto the canvas; null
 * goes back to the canvas.
 */
export function showVideoElement(id: string, element: HTMLVideoElement | null) {
  if (element) elements.set(id, element);
  else elements.delete(id);
  setVideoFrame(id, element ?? displayCanvas(id));
}

/** What video `id` is shown through now: its playing element, or else its canvas. */
export const displaySource = (
  id: string,
): HTMLCanvasElement | HTMLVideoElement =>
  elements.get(id) ?? displayCanvas(id);

/** The size in pixels of what a video is shown through: an element's `width` is its layout box, not its picture. */
export const pixelSizeOf = (source: HTMLCanvasElement | HTMLVideoElement) =>
  "videoWidth" in source
    ? { width: source.videoWidth, height: source.videoHeight }
    : { width: source.width, height: source.height };

/** Whether video `id` has a picture to show: its canvas starts out as a single empty pixel. */
export const hasVideoPicture = (id: string) => {
  const source = elements.get(id) ?? canvases.get(id);
  return source !== undefined && pixelSizeOf(source).width > 1;
};

/** The canvas of video `id` if one was made; unlike `displayCanvas` it makes none. */
export const peekDisplayCanvas = (id: string) => canvases.get(id);

/** Gives the canvas's memory back; Safari counts canvas memory and refuses new canvases past its limit. */
export function releaseDisplayCanvas(id: string) {
  elements.delete(id);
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
