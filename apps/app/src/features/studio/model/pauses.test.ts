import { describe, expect, it } from "vite-plus/test";

import type { DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";
import type { DesignDocument } from "./document";
import { applySkips, pausesBetween, planPauses, withSkips } from "./pauses";
import { clipMediaAt, type Span } from "./skips";

const video = (over: Partial<VideoObject> = {}) =>
  ({
    id: "v",
    kind: "video",
    start: 0,
    duration: 12,
    offset: 0,
    mediaDuration: 12,
    ...over,
  }) as VideoObject;
const text = (id: string, start: number, duration: number) =>
  ({ id, kind: "text", start, duration }) as DesignObject;
const draftOf = (objects: DesignObject[], duration: number) =>
  ({ fps: 30, duration, objects }) as unknown as DesignDocument;

/** Speech with a silence of 1.5 s at the start, 0.5 s, 2 s, and 3 s at the end. */
const SPEECH: Span[] = [
  [1.5, 3],
  [3.5, 5],
  [7, 9],
];

describe("pausesBetween", () => {
  it("leaves out the long silences and keeps a little room around the words", () => {
    expect(pausesBetween(SPEECH, 0, 12, "normal")).toEqual([
      [0, 1.38],
      [5.2, 6.88],
      [9.2, 12],
    ]);
  });

  it("cuts more at a faster level and less at a calmer one", () => {
    const count = (level: "calm" | "normal" | "fast") =>
      pausesBetween(SPEECH, 0, 12, level).length;
    expect(count("fast")).toBe(4);
    expect(count("calm")).toBe(3);
    const total = (level: "calm" | "normal" | "fast") =>
      pausesBetween(SPEECH, 0, 12, level).reduce(
        (sum, [a, b]) => sum + b - a,
        0,
      );
    expect(total("calm")).toBeLessThan(total("normal"));
    expect(total("normal")).toBeLessThan(total("fast"));
  });

  it("cuts nothing out of a video in which nobody speaks", () => {
    expect(pausesBetween([], 0, 12, "fast")).toEqual([]);
  });

  it("looks only at the part of the file the clip covers", () => {
    expect(pausesBetween(SPEECH, 4, 8, "normal")).toEqual([[5.2, 6.88]]);
  });
});

describe("planPauses", () => {
  it("says how long the clip will be, and gives the same answer once it is cut", () => {
    const plan = planPauses(video(), SPEECH, "normal");
    expect(plan.before).toBe(12);
    // 12 s less 1.38, 1.68 and 2.8, down to a tenth.
    expect(plan.after).toBeCloseTo(6.1);
    const cut = withSkips(video(), plan.skips);
    const again = planPauses(cut, SPEECH, "normal");
    expect(again).toMatchObject({
      applied: true,
      before: 12,
      after: plan.after,
    });
    expect(planPauses(cut, SPEECH, "calm").before).toBe(12);
  });

  it("gives a cut video its whole length back", () => {
    const cut = withSkips(video(), planPauses(video(), SPEECH, "fast").skips);
    const whole = withSkips(cut, []);
    expect(whole.duration).toBe(12);
    expect(whole.skips).toBeUndefined();
  });
});

describe("applySkips", () => {
  const cut = withSkips(video(), pausesBetween(SPEECH, 0, 12, "normal"));

  it("moves what follows up, and keeps a text on the words it was put on", () => {
    const over = text("over", 7.5, 1);
    const after = text("after", 12, 2);
    const next = { ...video({ id: "w", start: 12, duration: 3 }) };
    const draft = draftOf([video(), over, next, after], 15);
    applySkips(cut)(draft);
    const [first, moved, second, last] = draft.objects;
    expect(first!.duration).toBeCloseTo(6.1);
    expect(clipMediaAt(cut, moved!.start)).toBeCloseTo(7.5, 1);
    expect(moved!.duration).toBe(1);
    expect(second!.start).toBeCloseTo(6.1);
    expect(last!.start).toBeCloseTo(6.1);
    expect(draft.duration).toBeCloseTo(9.1);
  });

  it("keeps a logo that covers the whole video covering it, both ways", () => {
    const draft = draftOf([video(), text("logo", 0, 12)], 12);
    applySkips(cut)(draft);
    expect(draft.objects[1]).toMatchObject({ start: 0 });
    expect(draft.objects[1]!.duration).toBeCloseTo(6.1);
    applySkips(withSkips(cut, []))(draft);
    expect(draft.objects[1]!.duration).toBeCloseTo(12);
    expect(draft.duration).toBe(12);
  });
});
