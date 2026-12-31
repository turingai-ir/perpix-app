/** Editor only: captions drawn smaller and coarser than the export's (every design pixel, the exact time). */
export const captionPreview = { pixelRatio: 1, stepMs: 0, light: false };

export const setCaptionPreview = (
  pixelRatio: number,
  stepMs: number,
  light = false,
) => {
  captionPreview.pixelRatio = pixelRatio;
  captionPreview.stepMs = stepMs;
  captionPreview.light = light;
};
