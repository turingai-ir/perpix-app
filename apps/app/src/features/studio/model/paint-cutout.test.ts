import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import type { Painter } from "../objects/base";
import type { DesignObject } from "../objects/registry";
import { setVideoFrame } from "../objects/video/video-frames";
import { setVideoMatte } from "../objects/video/video-mattes";
import { paintObjects } from "./paint-document";

vi.mock("@perpix/caption-renderer", () => ({
  subjectLayer: () => "layer",
}));

const object = (id: string, kind: string, behind?: string) =>
  ({
    id,
    kind,
    x: 50,
    y: 50,
    width: 100,
    height: 100,
    rotation: 0,
    start: 0,
    duration: 10,
    opacity: 1,
    animation: {},
    behind: behind ? { videoId: behind } : undefined,
  }) as unknown as DesignObject;

const run = (objects: DesignObject[]) => {
  const log: string[] = [];
  const painter = new Proxy(
    {},
    {
      get:
        (_, key: string) =>
        (...args: unknown[]) => {
          if (key === "drawImage") log.push(`drawImage:${String(args[0])}`);
        },
      set: () => true,
    },
  ) as unknown as Painter;
  paintObjects(painter, objects, 1, 10, (_, o) => log.push(`paint:${o.id}`));
  return log;
};

afterEach(() => {
  setVideoFrame("v", null);
  setVideoMatte("v", null);
});

vi.mock("./behind-subject", () => ({
  BEHIND_SUBJECT_ENABLED: true,
  behindOf: (object: { behind?: { videoId: string } }) => object.behind,
}));

describe("an object behind a video's subject", () => {
  const scene = [object("v", "video"), object("t", "text", "v")];

  it("is followed by the subject of the video laid over it", () => {
    setVideoFrame("v", "frame" as unknown as CanvasImageSource);
    setVideoMatte("v", "matte" as unknown as CanvasImageSource);

    expect(run(scene)).toEqual(["paint:v", "paint:t", "drawImage:layer"]);
  });

  it("stays in front when the matte is not there yet", () => {
    setVideoFrame("v", "frame" as unknown as CanvasImageSource);

    expect(run(scene)).toEqual(["paint:v", "paint:t"]);
  });

  it("stays in front when the video it names is not in the design", () => {
    setVideoFrame("v", "frame" as unknown as CanvasImageSource);
    setVideoMatte("v", "matte" as unknown as CanvasImageSource);

    expect(run([object("t", "text", "v")])).toEqual(["paint:t"]);
  });
});
