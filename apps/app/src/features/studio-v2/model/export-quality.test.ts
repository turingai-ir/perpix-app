import { describe, expect, it } from "vite-plus/test";

import { planExport } from "./export-plan";
import { QUALITY_MAX_SIDE, isExportQuality } from "./export-quality";

const sizeOf = (
  width: number,
  height: number,
  quality: "high" | "medium" | "low",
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

  it("knows what a quality is", () => {
    expect(isExportQuality("medium")).toBe(true);
    expect(isExportQuality("ultra")).toBe(false);
  });
});
