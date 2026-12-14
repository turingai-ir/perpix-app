import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { useCanvasFit } from "./use-canvas-fit";

describe("useCanvasFit", () => {
  beforeEach(() => {
    vi.stubGlobal("window", { devicePixelRatio: 3 });
    vi.stubGlobal("navigator", { hardwareConcurrency: 8, deviceMemory: 8 });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("draws a phone's canvas at two device pixels at most", () => {
    const fit = useCanvasFit({
      area: { width: 375, height: 600 },
      width: 1080,
      height: 1920,
    });
    expect(fit.pixelRatio).toBe(2);
  });

  it("draws a weak phone's canvas at one and a half", () => {
    vi.stubGlobal("navigator", { hardwareConcurrency: 4, deviceMemory: 2 });
    const fit = useCanvasFit({
      area: { width: 375, height: 600 },
      width: 1080,
      height: 1920,
    });
    expect(fit.pixelRatio).toBe(1.5);
  });
});
