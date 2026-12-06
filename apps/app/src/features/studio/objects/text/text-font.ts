import { FONT_NAME, fontOf } from "./text-layout";

const FONT_URL = "/fonts/dastkhat/Dastkhat-Variable.woff2";

let loading: Promise<void> | undefined;

const load = async (): Promise<void> => {
  const fonts = (globalThis as { fonts?: FontFaceSet }).fonts;
  if (!fonts) return;
  // On the page the stylesheet declares the face; a worker has no stylesheet, so it is added here.
  if ((await fonts.load(fontOf(16))).length) return;
  const face = await new FontFace(FONT_NAME, `url(${FONT_URL})`, {
    weight: "100 900",
  }).load();
  fonts.add(face);
};

/** Makes the text font ready to draw with, on the page and in a worker. A failure leaves the fallback font. */
export const loadTextFont = (): Promise<void> => {
  loading ??= load().catch(() => undefined);
  return loading;
};
