import { expect, test } from "vite-plus/test";

import {
  bandAt,
  boundariesOf,
  isVisibleAt,
} from "../src/features/studio-v2/model/timeline";

const clips = [
  { start: 0, duration: 3 },
  { start: 2, duration: 3 },
];

test("what is visible is the same everywhere within one band", () => {
  const boundaries = boundariesOf(clips, 5);
  expect(boundaries).toEqual([0, 2, 3, 5]);
  for (let tenth = 0; tenth <= 50; tenth += 1) {
    const time = tenth / 10;
    for (let other = tenth; other <= 50; other += 1) {
      if (bandAt(boundaries, other / 10) !== bandAt(boundaries, time)) break;
      for (const clip of clips) {
        expect(isVisibleAt(clip, other / 10, 5)).toBe(
          isVisibleAt(clip, time, 5),
        );
      }
    }
  }
});

test("the last instant of the design is a band of its own", () => {
  const boundaries = boundariesOf(clips, 5);
  expect(bandAt(boundaries, 5)).not.toBe(bandAt(boundaries, 4.9));
});
