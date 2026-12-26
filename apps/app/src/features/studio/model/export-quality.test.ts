import { describe, expect, it } from "vite-plus/test";

import { planExport } from "./export-plan";
import {
  QUALITY_MAX_SIDE,
  estimatedExportBytes,
  isExportQuality,
} from "./export-quality";

const sizeOf = (
  width: number,
  height: number,
  quality: "ultra" | "high" | "medium" | "low",
) => {
  const plan = planExport(
    { width, height, duration: 1 },
    30,
    QUALITY_MAX_SIDE[quality],
  );
  return [plan.width, plan.height];
};

describe("export quality", () => {
  it("scales a vertical design down to 1080p, 720p and 480p", () => {
    expect(sizeOf(1080, 1920, "high")).toEqual([1080, 1920]);
    expect(sizeOf(1080, 1920, "medium")).toEqual([720, 1280]);
    expect(sizeOf(1080, 1920, "low")).toEqual([480, 854]);
  });

  it("does the same for a wide design", () => {
    expect(sizeOf(1920, 1080, "medium")).toEqual([1280, 720]);
  });

  it("never makes a small design larger", () => {
    expect(sizeOf(600, 600, "high")).toEqual([600, 600]);
  });

  it("draws a 1080p design at twice its size for 4K", () => {
    expect(sizeOf(1080, 1920, "ultra")).toEqual([2160, 3840]);
    expect(sizeOf(1920, 1080, "ultra")).toEqual([3840, 2160]);
  });

  it("knows what a quality is", () => {
    expect(isExportQuality("medium")).toBe(true);
    expect(isExportQuality("huge")).toBe(false);
  });
});

describe("estimatedExportBytes", () => {
  const MB = 1024 * 1024;
  const full = { width: 1080, height: 1920 };

  it("matches a measured export: 73.7 s at 1080 by 1920 with sound came out at 40 MiB", () => {
    const measured = { high: 40.0, medium: 12.3, low: 5.2 };
    const sizes = {
      high: full,
      medium: { width: 720, height: 1280 },
      low: { width: 480, height: 854 },
    };
    for (const quality of ["high", "medium", "low"] as const) {
      const estimate =
        estimatedExportBytes(quality, sizes[quality], 73.7, true) / MB;
      expect(
        Math.abs(estimate - measured[quality]) / measured[quality],
      ).toBeLessThan(0.1);
    }
  });

  it("falls with the quality and with the size of the picture", () => {
    const high = estimatedExportBytes("high", full, 60, false);
    const medium = estimatedExportBytes(
      "medium",
      { width: 720, height: 1280 },
      60,
      false,
    );
    const low = estimatedExportBytes(
      "low",
      { width: 480, height: 854 },
      60,
      false,
    );
    expect(high).toBeGreaterThan(medium);
    expect(medium).toBeGreaterThan(low);
  });

  it("adds the sound track and grows with the length", () => {
    const quiet = estimatedExportBytes("low", full, 10, false);
    expect(estimatedExportBytes("low", full, 10, true)).toBeCloseTo(
      quiet + 160_000,
      -2,
    );
    expect(estimatedExportBytes("low", full, 20, false)).toBeCloseTo(
      quiet * 2,
      0,
    );
  });
});
