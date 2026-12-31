import { describe, expect, it } from "vite-plus/test";

import type { DesignObject } from "../objects/registry";
import { knownWords } from "../objects/caption/known-words";
import type { VideoObject } from "../objects/video/video-model";
import { followVideos } from "./caption-link";
import { duplicateObject, splitObject } from "./clip-edits";
import { swapObject, type DesignDocument } from "./document";

const video = (patch: Partial<VideoObject> = {}) =>
  ({
    id: "v1",
    kind: "video",
    source: { kind: "gallery", fileId: "f1", name: "a.mp4" },
    start: 0,
    duration: 10,
    offset: 0,
    animation: {},
    ...patch,
  }) as unknown as VideoObject;

const caption = (patch: Record<string, unknown> = {}) =>
  ({
    id: "c1",
    kind: "caption",
    videoId: "v1",
    start: 0,
    duration: 10,
    offset: 0,
    animation: {},
    words: [{ text: "سلام", startMs: 0, endMs: 500 }],
    ...patch,
  }) as unknown as DesignObject;

const doc = (...objects: DesignObject[]) =>
  ({ duration: 60, objects }) as unknown as DesignDocument;

describe("captions that follow a video", () => {
  it("run exactly with the video once it is trimmed or moved", () => {
    const draft = doc(video({ start: 4, duration: 3, offset: 2 }), caption());
    followVideos(draft);
    expect(draft.objects[1]).toMatchObject({
      start: 4,
      duration: 3,
      offset: 2,
    });
  });

  it("go when their video goes", () => {
    const draft = doc(caption());
    followVideos(draft);
    expect(draft.objects).toEqual([]);
  });

  it("are cut with the video, the second part getting its own copy of the words", () => {
    const draft = doc(video(), caption());
    splitObject("v1", 4, "v2")(draft);
    followVideos(draft);
    const captions = draft.objects
      .filter((o) => o.kind === "caption")
      .sort((a, b) => a.videoId!.localeCompare(b.videoId!));
    expect(captions).toHaveLength(2);
    expect(
      captions.map((c) => [c.videoId, c.start, c.duration, c.offset]),
    ).toEqual([
      ["v1", 0, 4, 0],
      ["v2", 4, 6, 4],
    ]);
    expect(captions[1]?.id).not.toBe("c1");
  });

  it("a cut leaves the entrance to the first part and the exit to the second", () => {
    const fade = { preset: "fade", duration: 1, ease: "linear" } as const;
    const animation = { in: fade, out: fade };
    const draft = doc(video({ animation }), caption({ animation }));
    splitObject("v1", 4, "v2")(draft);
    for (const object of draft.objects) {
      const first = object.id === "v1" || object.id === "c1";
      expect(object.animation).toEqual(first ? { in: fade } : { out: fade });
    }
  });

  it("cutting the caption cuts the video", () => {
    const draft = doc(video(), caption());
    splitObject("c1", 4, "v2")(draft);
    expect(draft.objects.filter((o) => o.kind === "video")).toHaveLength(2);
  });

  it("are copied with a copied video", () => {
    const draft = doc(video(), caption());
    duplicateObject("v1", "v2")(draft);
    expect(draft.objects.filter((o) => o.kind === "caption")).toHaveLength(2);
  });

  it("go when a missing video is replaced by a different video", () => {
    const draft = doc(video(), caption());
    const replacement = video({ id: "v2", duration: 75 });
    swapObject("v1", replacement)(draft);
    followVideos(draft);
    expect(draft.duration).toBe(75);
    expect(draft.objects).toHaveLength(1);
    expect(draft.objects[0]?.id).toBe("v2");
  });

  it("syncs playback speed with the linked video and keeps split offsets accurate", () => {
    const draft = doc(video({ duration: 5, speed: 2 }), caption());
    followVideos(draft);
    expect(draft.objects[1]).toMatchObject({
      start: 0,
      duration: 5,
      offset: 0,
      speed: 2,
    });

    splitObject("v1", 2, "v2")(draft);
    followVideos(draft);
    const captions = draft.objects
      .filter((o) => o.kind === "caption")
      .sort((a, b) => a.videoId!.localeCompare(b.videoId!));
    expect(
      captions.map((c) => [c.videoId, c.start, c.duration, c.offset, c.speed]),
    ).toEqual([
      ["v1", 0, 2, 0, 2],
      ["v2", 2, 3, 4, 2],
    ]);
  });
});

describe("knownWords", () => {
  it("finds the words made for the same file in another clip", () => {
    const objects = [video(), caption(), video({ id: "v2" })];
    expect(knownWords(objects, objects[2] as VideoObject)).toHaveLength(1);
  });

  it("finds nothing for a file not heard yet", () => {
    const objects = [video(), caption()];
    const other = video({
      id: "v3",
      source: { kind: "gallery", fileId: "f2", name: "b.mp4" },
    });
    expect(knownWords(objects, other)).toBeUndefined();
  });
});
