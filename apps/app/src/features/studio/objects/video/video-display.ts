/**
 * The canvas each video object is shown through in the editor, by object id. Konva draws it like an image, and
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
  return canvas;
}

/** Gives the canvas's memory back; Safari counts canvas memory and refuses new canvases past its limit. */
export function releaseDisplayCanvas(id: string) {
  const canvas = canvases.get(id);
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
  canvases.delete(id);
}
