import { expect, test } from "@playwright/test";

import { isConfigValid, sanitizeConfigValues } from "../model/form-schema";
import type { JsonConfigSchema } from "../model/form-types";

/** The rules HappyWan's reference mode has: one kind of reference at least, none of them empty. */
const referenceSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    duration: { type: "integer", minimum: 2, maximum: 45, default: 5 },
    resolution: { type: "string", enum: ["480p", "1080p"], default: "1080p" },
    aspect_ratio: { type: "string", enum: ["16:9", "9:16"] },
    reference_images: {
      type: "array",
      items: { type: "string" },
      minItems: 1,
    },
    reference_videos: {
      type: "array",
      items: { type: "string" },
      minItems: 1,
    },
  },
  anyOf: [
    { required: ["reference_images"] },
    { required: ["reference_videos"] },
  ],
  required: ["duration", "resolution"],
} as unknown as JsonConfigSchema;

test("a request with only empty reference lists is not complete", () => {
  const values = {
    duration: 5,
    resolution: "1080p",
    reference_images: [],
    reference_videos: [],
  };
  expect(isConfigValid(referenceSchema, values)).toBe(false);
});

test("the empty lists are dropped from what is sent, not sent as empty", () => {
  const clean = sanitizeConfigValues(referenceSchema, {
    duration: 5,
    resolution: "1080p",
    reference_images: [],
  });
  expect(clean).not.toHaveProperty("reference_images");
});

test("one reference makes the request complete", () => {
  expect(
    isConfigValid(referenceSchema, {
      duration: 5,
      resolution: "1080p",
      reference_images: ["3f1f7a52-0c1d-4f64-9a52-6f6d7c1e2a10"],
    }),
  ).toBe(true);
});

test("a field left over from another mode is dropped, not sent", () => {
  const clean = sanitizeConfigValues(referenceSchema, {
    duration: 5,
    resolution: "1080p",
    reference_images: ["3f1f7a52-0c1d-4f64-9a52-6f6d7c1e2a10"],
    frame_images: [],
  });
  expect(clean).not.toHaveProperty("frame_images");
  expect(isConfigValid(referenceSchema, clean)).toBe(true);
});
