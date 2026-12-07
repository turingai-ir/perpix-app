import { expect, test } from "@playwright/test";

import { pickTier } from "../model/engine-tier";

test("a device with little memory gets the smallest preview", () => {
  expect(pickTier({ cores: 8, memoryGb: 2 }).maxSide).toBe(854);
});

test("few cores get the smallest preview even when memory is unknown", () => {
  expect(pickTier({ cores: 4, memoryGb: undefined }).maxSide).toBe(854);
});

test("a device that tells nothing about memory is judged by its cores", () => {
  expect(pickTier({ cores: 6, memoryGb: undefined }).maxSide).toBe(1280);
});

test("a strong device gets the largest preview", () => {
  const tier = pickTier({ cores: 8, memoryGb: 8 });
  expect(tier.maxSide).toBe(1600);
  expect(tier.maxDecoders).toBeGreaterThan(pickTier({ cores: 4 }).maxDecoders);
});

test("nothing known gives the middle tier", () => {
  expect(pickTier({}).maxSide).toBe(1280);
});
