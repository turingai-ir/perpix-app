import { expect, test } from "@playwright/test";

import {
  TIERS,
  bitrateFor,
  codecCandidates,
  levelFor,
  tierSize,
} from "../export/tiers";
import type { TierId } from "../export/types";

const tier = (id: TierId) => TIERS.find((candidate) => candidate.id === id)!;

test("a design that fits a tier keeps its size, a bigger one is scaled down to even sides", () => {
  expect(tierSize({ width: 1080, height: 1350 }, tier("1080p30"))).toEqual({
    width: 1080,
    height: 1350,
  });
  const big = tierSize({ width: 4000, height: 3000 }, tier("4k30"));
  expect(big.width % 2).toBe(0);
  expect(big.height % 2).toBe(0);
  expect(big.width * big.height).toBeLessThanOrEqual(8_294_400);
  expect(tierSize({ width: 1080, height: 1920 }, tier("4k60"))).toEqual({
    width: 1080,
    height: 1920,
  });
  expect(tierSize({ width: 2160, height: 3840 }, tier("4k60"))).toEqual({
    width: 2160,
    height: 3840,
  });
  const square = tierSize({ width: 5000, height: 5000 }, tier("4k30"));
  expect(Math.max(square.width, square.height)).toBeLessThanOrEqual(4096);
  // Few pixels but one long side: still kept under what H.264 takes.
  const strip = tierSize({ width: 400, height: 6000 }, tier("4k30"));
  expect(strip.height).toBeLessThanOrEqual(4096);
});

test("the level is the smallest that holds the size and the frame rate", () => {
  expect(levelFor("avc", 1920, 1080, 30)).toBe("28");
  expect(levelFor("avc", 1920, 1080, 60)).toBe("2A");
  expect(levelFor("avc", 3840, 2160, 30)).toBe("33");
  expect(levelFor("avc", 3840, 2160, 60)).toBe("34");
  expect(levelFor("avc", 1280, 720, 30)).toBe("1F");
  expect(levelFor("hevc", 3840, 2160, 60)).toBe("153");
  expect(levelFor("av1", 3840, 2160, 60)).toBe("13");
  expect(levelFor("avc", 8192, 8192, 60)).toBeNull();
});

test("the bitrate grows with the pixels and the codecs come in order of preference", () => {
  const avc4k60 = bitrateFor("avc", 3840, 2160, 60);
  expect(avc4k60).toBeGreaterThan(40_000_000);
  expect(avc4k60).toBeLessThan(50_000_000);
  expect(bitrateFor("avc", 1920, 1080, 30)).toBeCloseTo(8_957_952, -3);
  expect(
    codecCandidates(tier("4k60"), 3840, 2160).map((codec) => codec.string),
  ).toEqual([
    "hvc1.1.6.L153.B0",
    "avc1.640034",
    "av01.0.13M.08",
    "vp09.00.51.08",
  ]);
});
