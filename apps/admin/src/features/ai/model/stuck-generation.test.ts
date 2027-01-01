import { describe, expect, test } from "vite-plus/test";

import { isStuckGeneration } from "./stuck-generation";

const now = new Date("2027-01-01T12:00:00Z");
const old = "2027-01-01T10:59:59Z";

describe("isStuckGeneration", () => {
  test.each([
    "PENDING",
    "SUBMITTING",
    "WAITING_RESULT",
    "PROCESSING_OUTPUT",
  ] as const)(
    "an unfinished %s generation older than an hour may be failed",
    (status) => {
      expect(isStuckGeneration({ status, created_at: old }, now)).toBe(true);
    },
  );

  test.each(["COMPLETED", "FAILED", "NEEDS_REVIEW"] as const)(
    "a %s generation is not stuck",
    (status) => {
      expect(isStuckGeneration({ status, created_at: old }, now)).toBe(false);
    },
  );

  test("a generation of one hour is still running", () => {
    const created_at = "2027-01-01T11:00:00Z";
    expect(
      isStuckGeneration({ status: "WAITING_RESULT", created_at }, now),
    ).toBe(false);
  });
});
