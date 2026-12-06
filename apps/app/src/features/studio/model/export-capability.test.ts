import { describe, expect, it } from "vite-plus/test";

import { isSlow, qualityIssue, storageNeeded } from "./export-capability";

describe("what a device can export", () => {
  it("a quality it cannot encode is a device issue, whatever the room", () => {
    expect(qualityIssue(0, 1, Infinity)).toBe("device");
  });

  it("a file that does not fit with its margin is a storage issue", () => {
    const bytes = 100 * 1024 * 1024;
    expect(qualityIssue(60, bytes, storageNeeded(bytes) - 1)).toBe("storage");
    expect(qualityIssue(60, bytes, storageNeeded(bytes))).toBeUndefined();
  });

  it("is slow only where the encoder cannot keep up with the frame rate", () => {
    expect(isSlow(45, 60)).toBe(true);
    expect(isSlow(45, 30)).toBe(false);
    expect(isSlow(0, 30)).toBe(false);
    expect(isSlow(undefined, 30)).toBe(false);
  });
});
