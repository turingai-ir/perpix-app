import { captionPageWords } from "../objects/caption/caption-painter";
import type { DesignObject } from "../objects/registry";
import { poseAt } from "./animation/pose";

type Corners = [number, number][];

/** A word is put in front of the subject above this share of it that the subject covers, and goes back below `BACK`. */
const FRONT = 0.6;
const BACK = 0.4;
const SAMPLE = { width: 16, height: 8 } as const;

let sampler: HTMLCanvasElement | OffscreenCanvas | null = null;
const inFront = new Map<string, boolean>();

const sampleContext = () => {
  sampler ??=
    typeof document === "undefined"
      ? new OffscreenCanvas(SAMPLE.width, SAMPLE.height)
      : Object.assign(document.createElement("canvas"), SAMPLE);
  return sampler.getContext("2d", { willReadFrequently: true }) as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
};

/** The share of the box `x, y, width, height` (fractions of the video) that the matte covers, from 0 to 1. */
function coverage(
  matte: CanvasImageSource,
  box: { x: number; y: number; width: number; height: number },
): number {
  const ctx = sampleContext();
  const size = matte as unknown as { width: number; height: number };
  if (!ctx || !size.width) return 0;
  const x0 = Math.min(Math.max(box.x, 0), 1);
  const y0 = Math.min(Math.max(box.y, 0), 1);
  const x1 = Math.min(Math.max(box.x + box.width, 0), 1);
  const y1 = Math.min(Math.max(box.y + box.height, 0), 1);
  if (x1 <= x0 || y1 <= y0) return 0;
  ctx.clearRect(0, 0, SAMPLE.width, SAMPLE.height);
  ctx.drawImage(
    matte,
    x0 * size.width,
    y0 * size.height,
    (x1 - x0) * size.width,
    (y1 - y0) * size.height,
    0,
    0,
    SAMPLE.width,
    SAMPLE.height,
  );
  const { data } = ctx.getImageData(0, 0, SAMPLE.width, SAMPLE.height);
  let sum = 0;
  for (let i = 3; i < data.length; i += 4) sum += data[i] ?? 0;
  return sum / (255 * SAMPLE.width * SAMPLE.height);
}

/**
 * Where the subject must not cover the caption `owner`, as shapes in the video's own pixels: every word that is
 * not a key word stays in front, and so does a key word the subject would hide too much of. Only the key words
 * stand behind. A page with no key word lets its longest word stand behind, so the effect is never empty.
 */
export function behindHoles(
  owner: DesignObject,
  video: DesignObject,
  time: number,
  matte: CanvasImageSource,
): Corners[] {
  if (owner.kind !== "caption") return [];
  const words = captionPageWords(owner, time);
  if (words.length === 0) return [];
  const hasKey = words.some((word) => word.key);
  let longest = words[0];
  for (const word of words) {
    if (word.word.text.length > (longest?.word.text.length ?? 0)) {
      longest = word;
    }
  }
  const from = poseAt(owner, time);
  const to = poseAt(video, time);
  const fromAngle = (owner.rotation * Math.PI) / 180;
  const toAngle = (-video.rotation * Math.PI) / 180;
  const toVideo = (lx: number, ly: number): [number, number] => {
    const ox = (lx - owner.width / 2) * from.scale;
    const oy = (ly - owner.height / 2) * from.scale;
    const dx =
      owner.x + from.dx + ox * Math.cos(fromAngle) - oy * Math.sin(fromAngle);
    const dy =
      owner.y + from.dy + ox * Math.sin(fromAngle) + oy * Math.cos(fromAngle);
    const rx = dx - (video.x + to.dx);
    const ry = dy - (video.y + to.dy);
    return [
      (rx * Math.cos(toAngle) - ry * Math.sin(toAngle)) / to.scale +
        video.width / 2,
      (rx * Math.sin(toAngle) + ry * Math.cos(toAngle)) / to.scale +
        video.height / 2,
    ];
  };
  const holes: Corners[] = [];
  for (const word of words) {
    const { x, y, width, height } = word.box;
    const corners: Corners = [
      toVideo(x, y),
      toVideo(x + width, y),
      toVideo(x + width, y + height),
      toVideo(x, y + height),
    ];
    const behind = hasKey ? word.key : word === longest;
    let front = !behind;
    if (behind) {
      const xs = corners.map(([cx]) => cx / video.width);
      const ys = corners.map(([, cy]) => cy / video.height);
      const left = Math.min(...xs);
      const top = Math.min(...ys);
      const covered = coverage(matte, {
        x: left,
        y: top,
        width: Math.max(...xs) - left,
        height: Math.max(...ys) - top,
      });
      const slot = `${owner.id}:${word.index}`;
      const was = inFront.get(slot) ?? false;
      front = was ? covered > BACK : covered > FRONT;
      inFront.set(slot, front);
    }
    if (front) holes.push(corners);
  }
  return holes;
}

/** A string that changes when `behindHoles` would give other shapes, so a layer drawn with them knows to redraw. */
export const holesKey = (holes: readonly Corners[]): string =>
  holes.map((corners) => corners.map(([x, y]) => `${Math.round(x)},${Math.round(y)}`).join(" ")).join("|");
