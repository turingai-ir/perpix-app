import { describe, expect, it } from "vite-plus/test";

import { previewTimeAt } from "./use-preview-time";

describe("previewTimeAt", () => {
  it("advances from the starting timestamp and wraps at duration", () => {
    expect(previewTimeAt(1200, 0, 3800)).toBe(1200);
    expect(previewTimeAt(1200, 500, 3800)).toBe(1700);
    expect(previewTimeAt(1200, 2600, 3800)).toBe(0);
    expect(previewTimeAt(1200, 2800, 3800)).toBe(200);
  });

  it("returns start time unchanged when duration is not positive", () => {
    expect(previewTimeAt(1200, 500, 0)).toBe(1200);
    expect(previewTimeAt(1200, 500, -100)).toBe(1200);
  });
});
