import { describe, expect, it } from "vite-plus/test";
import {
  isUsableMask,
  maskCoverage,
  type SubjectMask,
} from "../subject-cutout";

const mask = (values: number[], width = 2): SubjectMask => ({
  data: Uint8Array.from(values),
  width,
  height: values.length / width,
});

describe("maskCoverage", () => {
  it("is the share of the picture the subject covers", () => {
    expect(maskCoverage(mask([0, 0, 0, 0]))).toBe(0);
    expect(maskCoverage(mask([255, 255, 0, 0]))).toBe(0.5);
    expect(maskCoverage(mask([255, 255, 255, 255]))).toBe(1);
    expect(maskCoverage({ data: new Uint8Array(0), width: 0, height: 0 })).toBe(
      0,
    );
  });
});

describe("isUsableMask", () => {
  const many = (subject: number, total = 1000) =>
    mask(
      [
        ...Array<number>(subject).fill(255),
        ...Array<number>(total - subject).fill(0),
      ],
      10,
    );

  it("refuses an empty mask, a mask that covers everything and one of the wrong size", () => {
    expect(isUsableMask(many(0))).toBe(false);
    expect(isUsableMask(many(1000))).toBe(false);
    expect(isUsableMask({ data: new Uint8Array(3), width: 2, height: 2 })).toBe(
      false,
    );
  });

  it("accepts a mask with a person in it", () => {
    expect(isUsableMask(many(300))).toBe(true);
  });
});
