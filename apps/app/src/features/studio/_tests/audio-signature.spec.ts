import { expect, test } from "@playwright/test";

import { audioSignature } from "../model/audio-signature";

const clip = {
  id: "a",
  mediaId: "m1",
  start: 0,
  duration: 4,
  offset: 1,
  volume: 1,
  hasAudio: true,
  x: 10,
};

test("moving or restyling a video does not change what it sounds like", () => {
  expect(audioSignature([clip])).toBe(
    audioSignature([{ ...clip, x: 200, id: "a" }]),
  );
});

test("timing, source, volume or sound changes the signature", () => {
  const base = audioSignature([clip]);
  expect(audioSignature([{ ...clip, start: 1 }])).not.toBe(base);
  expect(audioSignature([{ ...clip, duration: 3 }])).not.toBe(base);
  expect(audioSignature([{ ...clip, offset: 0 }])).not.toBe(base);
  expect(audioSignature([{ ...clip, volume: 0.5 }])).not.toBe(base);
  expect(audioSignature([{ ...clip, mediaId: "m2" }])).not.toBe(base);
});

test("videos without sound are left out", () => {
  expect(audioSignature([{ ...clip, hasAudio: false }])).toBe(
    audioSignature([]),
  );
});

test("order does not matter, a second clip does", () => {
  const b = { ...clip, id: "b", start: 5 };
  expect(audioSignature([clip, b])).toBe(audioSignature([b, clip]));
  expect(audioSignature([clip, b])).not.toBe(audioSignature([clip]));
});

test("taking the noise out changes the signature, and an old video (no flag) is as recorded", () => {
  const base = audioSignature([clip]);
  expect(audioSignature([{ ...clip, denoise: true }])).not.toBe(base);
  expect(audioSignature([{ ...clip, denoise: false }])).toBe(base);
});
