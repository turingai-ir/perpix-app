import { describe, expect, it } from "vite-plus/test";

import type { DesignObject } from "../objects/registry";
import type { DesignDocument } from "./document";
import { removeClosingGap, trimAfter, trimBefore } from "./gap-edits";

const clip = (kind: string, id: string, start: number, duration: number) =>
  ({
    id,
    kind,
    start,
    duration,
    ...(kind === "video" ? { offset: 0, mediaDuration: 60 } : {}),
  }) as unknown as DesignObject;

const design = (duration: number, ...objects: DesignObject[]) =>
  ({ fps: 30, duration, objects }) as unknown as DesignDocument;

const placed = (draft: DesignDocument) =>
  draft.objects.map(({ id, start, duration }) => [id, start, duration]);

describe("removing a clip", () => {
  it("closes the hole a video leaves between others, with the texts after it", () => {
    const draft = design(
      9,
      clip("video", "a", 0, 3),
      clip("video", "b", 3, 2),
      clip("video", "c", 5, 4),
      clip("text", "t", 6, 1),
    );
    removeClosingGap("b")(draft);
    expect(placed(draft)).toEqual([
      ["a", 0, 3],
      ["c", 3, 4],
      ["t", 4, 1],
    ]);
    expect(draft.duration).toBe(7);
  });

  it("moves nothing while another video plays there", () => {
    const draft = design(
      9,
      clip("video", "a", 0, 9),
      clip("video", "b", 3, 2),
      clip("video", "c", 5, 4),
    );
    removeClosingGap("b")(draft);
    expect(placed(draft)).toEqual([
      ["a", 0, 9],
      ["c", 5, 4],
    ]);
  });

  it("moves nothing after the last video, or for a text", () => {
    const last = design(5, clip("video", "a", 0, 3), clip("text", "t", 3, 2));
    removeClosingGap("a")(last);
    expect(placed(last)).toEqual([["t", 3, 2]]);
    const text = design(5, clip("text", "t", 0, 2), clip("video", "a", 2, 3));
    removeClosingGap("t")(text);
    expect(placed(text)).toEqual([["a", 2, 3]]);
    expect(text.duration).toBe(5);
  });
});

describe("trimming to the playhead", () => {
  it("drops the start of a video and pulls what follows up", () => {
    const [a, b] = [clip("video", "a", 0, 6), clip("video", "b", 6, 4)];
    const draft = design(10, a!, b!);
    trimBefore(a!, 2)(draft);
    expect(draft.objects[0]).toMatchObject({
      start: 0,
      duration: 4,
      offset: 2,
    });
    expect(draft.objects[1]).toMatchObject({ start: 4, duration: 4 });
    expect(draft.duration).toBe(8);
  });

  it("drops the end of a video and pulls what follows up", () => {
    const [a, b] = [clip("video", "a", 0, 6), clip("video", "b", 6, 4)];
    const draft = design(10, a!, b!);
    trimAfter(a!, 2)(draft);
    expect(placed(draft)).toEqual([
      ["a", 0, 2],
      ["b", 2, 4],
    ]);
  });

  it("shortens a text where it is, and does nothing at its edge", () => {
    const text = clip("text", "t", 1, 4);
    const draft = design(10, text);
    trimBefore(text, 3)(draft);
    expect(placed(draft)).toEqual([["t", 3, 2]]);
    trimAfter(draft.objects[0]!, 3)(draft);
    expect(placed(draft)).toEqual([["t", 3, 2]]);
  });
});
