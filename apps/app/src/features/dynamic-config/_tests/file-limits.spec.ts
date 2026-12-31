import { expect, test } from "@playwright/test";

import { findFileLimitViolation, readFileLimits } from "../model/file-limits";

const wanReferenceVideos = {
  type: "array" as const,
  file_constraints: {
    content_types: ["video/mp4"],
    max_bytes: 104_857_600,
    max_total_duration_seconds: 15,
    metadata_bounds: { duration_seconds: { minimum: 1, maximum: 15 } },
  },
};

test("the limits come from the gateway's file contract", () => {
  expect(readFileLimits(wanReferenceVideos)).toEqual({
    maxBytes: 104_857_600,
    minSeconds: 1,
    maxSeconds: 15,
    maxTotalSeconds: 15,
  });
  expect(
    readFileLimits({
      type: "array",
      items: { type: "string", file_constraints: { max_bytes: 10 } },
    }),
  ).toEqual({ maxBytes: 10 });
  expect(readFileLimits({ type: "string" })).toBeNull();
});

test("a file that breaks its own limit is named with the limit", () => {
  const limits = readFileLimits(wanReferenceVideos)!;

  expect(
    findFileLimitViolation(
      [{ id: "a", sizeBytes: 200_000_000, durationSeconds: 5 }],
      limits,
    ),
  ).toEqual({ id: "a", key: "tooLarge", params: { maxMb: 100 } });
  expect(
    findFileLimitViolation(
      [{ id: "a", sizeBytes: 1, durationSeconds: 15.5 }],
      limits,
    ),
  ).toEqual({ id: "a", key: "tooLong", params: { maxSeconds: 15 } });
  expect(
    findFileLimitViolation(
      [{ id: "a", sizeBytes: 1, durationSeconds: 0.5 }],
      limits,
    ),
  ).toEqual({ id: "a", key: "tooShort", params: { minSeconds: 1 } });
});

test("the file that pushes the selection past its total is the one named", () => {
  const limits = readFileLimits(wanReferenceVideos)!;

  expect(
    findFileLimitViolation(
      [
        { id: "a", sizeBytes: 1, durationSeconds: 10 },
        { id: "b", sizeBytes: 1, durationSeconds: 5 },
        { id: "c", sizeBytes: 1, durationSeconds: 1 },
      ],
      limits,
    ),
  ).toEqual({ id: "c", key: "totalTooLong", params: { maxSeconds: 15 } });
});

test("files whose facts are unknown are left to the gateway", () => {
  const limits = readFileLimits(wanReferenceVideos)!;

  expect(
    findFileLimitViolation(
      [
        { id: "a", sizeBytes: 1, durationSeconds: 15 },
        { id: "b", sizeBytes: 1, durationSeconds: null },
      ],
      limits,
    ),
  ).toBeNull();
});
