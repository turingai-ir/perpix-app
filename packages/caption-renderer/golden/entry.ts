import { REFERENCE_TEMPLATES } from "../src/references";
import { offscreenCaptions } from "../src/offscreen";
import { ensureCaptionFont } from "../src/fonts";
import { CaptionRenderer } from "../src/renderer";
import { SAMPLE_WORDS } from "../src/samples";

const WIDTH = 1080;
const HEIGHT = 1920;
const PIXEL_RATIO = 0.5;

declare global {
  interface Window {
    goldenNames: () => string[];
    goldenFrame: (name: string, timeMs: number) => Promise<string>;
    goldenDiff: (a: string, b: string, tolerance: number) => Promise<number>;
    goldenFont: (base64: string) => Promise<void>;
    goldenCommands: (name: string, timeMs: number) => Promise<string>;
  }
}

window.goldenNames = () => Object.keys(REFERENCE_TEMPLATES);

window.goldenFont = async (base64) => {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const face = new FontFace("Dastkhat", bytes.buffer, { weight: "100 900" });
  document.fonts.add(await face.load());
};

window.goldenFrame = async (name, timeMs) => {
  const reference = REFERENCE_TEMPLATES[name];
  if (!reference) throw new Error(`unknown template ${name}`);
  await ensureCaptionFont(reference.template);
  const captions = offscreenCaptions(
    reference.template,
    SAMPLE_WORDS.fa,
    WIDTH,
    HEIGHT,
    PIXEL_RATIO,
  );
  const source = captions.render(timeMs) as HTMLCanvasElement;
  const flat = document.createElement("canvas");
  flat.width = source.width;
  flat.height = source.height;
  const ctx = flat.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, flat.width, flat.height);
  ctx.drawImage(source, 0, 0);
  captions.destroy();
  return flat.toDataURL("image/png");
};

/** The drawing commands of a frame as JSON: what a native executor is given, with the words already measured. */
window.goldenCommands = async (name, timeMs) => {
  const reference = REFERENCE_TEMPLATES[name];
  if (!reference) throw new Error(`unknown template ${name}`);
  await ensureCaptionFont(reference.template);
  const renderer = new CaptionRenderer(reference.template);
  renderer.setWords(SAMPLE_WORDS.fa);
  const commands = renderer.commands(timeMs, WIDTH, HEIGHT);
  renderer.destroy();
  return JSON.stringify(commands);
};

const pixels = async (url: string) => {
  const bitmap = await createImageBitmap(await (await fetch(url)).blob());
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0);
  return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
};

/** Count of pixels whose any channel differs by more than `tolerance` of 255. */
window.goldenDiff = async (a, b, tolerance) => {
  const [first, second] = await Promise.all([pixels(a), pixels(b)]);
  if (first.width !== second.width || first.height !== second.height) {
    return Number.MAX_SAFE_INTEGER;
  }
  let different = 0;
  for (let i = 0; i < first.data.length; i += 4) {
    for (let c = 0; c < 4; c++) {
      if (Math.abs(first.data[i + c]! - second.data[i + c]!) > tolerance) {
        different++;
        break;
      }
    }
  }
  return different;
};
