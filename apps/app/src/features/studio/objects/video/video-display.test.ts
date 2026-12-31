import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import {
  displayCanvas,
  displaySource,
  hasVideoPicture,
  pixelSizeOf,
  releaseDisplayCanvas,
  showVideoElement,
} from "./video-display";
import { videoFrame } from "./video-frames";

describe("video display", () => {
  beforeEach(() => {
    vi.stubGlobal("document", {
      createElement: () => ({ width: 0, height: 0 }),
    });
  });

  afterEach(() => {
    releaseDisplayCanvas("v");
    vi.unstubAllGlobals();
  });

  it("shows a video through its canvas by default", () => {
    const canvas = displayCanvas("v");
    expect(displaySource("v")).toBe(canvas);
    expect(videoFrame("v")).toBe(canvas);
  });

  it("shows the playing element itself once one is given, with no copy in between", () => {
    displayCanvas("v");
    const element = {} as HTMLVideoElement;
    showVideoElement("v", element);

    expect(displaySource("v")).toBe(element);
    expect(videoFrame("v")).toBe(element);
  });

  it("goes back to the canvas when the element goes", () => {
    const canvas = displayCanvas("v");
    showVideoElement("v", {} as HTMLVideoElement);
    showVideoElement("v", null);

    expect(displaySource("v")).toBe(canvas);
    expect(videoFrame("v")).toBe(canvas);
  });

  it("forgets the element when the video's display is let go", () => {
    displayCanvas("v");
    showVideoElement("v", {} as HTMLVideoElement);
    releaseDisplayCanvas("v");

    expect(videoFrame("v")).toBeUndefined();
    expect(displaySource("v")).not.toHaveProperty("videoWidth");
  });

  it("measures an element by its video's size and a canvas by its own", () => {
    const element = { width: 0, height: 0, videoWidth: 360, videoHeight: 640 };
    expect(pixelSizeOf(element as HTMLVideoElement)).toEqual({
      width: 360,
      height: 640,
    });
    expect(pixelSizeOf({ width: 4, height: 2 } as HTMLCanvasElement)).toEqual({
      width: 4,
      height: 2,
    });
  });

  it("has no picture while its canvas is still the empty pixel it starts as", () => {
    expect(hasVideoPicture("v")).toBe(false);
    const canvas = displayCanvas("v");
    expect(hasVideoPicture("v")).toBe(false);

    canvas.width = 360;
    canvas.height = 640;
    expect(hasVideoPicture("v")).toBe(true);
  });
});
