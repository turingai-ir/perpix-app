import { expect, test } from "@playwright/test";

import { animationSchema, effectSchema } from "../model/animation/animation";
import { REST_POSE, poseAt } from "../model/animation/pose";
import type { Animation } from "../model/animation/animation";

const clip = (animation: Animation, extra = {}) => ({
  start: 2,
  duration: 3,
  width: 200,
  height: 100,
  animation,
  ...extra,
});
const linear = (
  preset:
    | "fade"
    | "slideUp"
    | "slideDown"
    | "slideLeft"
    | "slideRight"
    | "zoom",
) => ({ preset, duration: 1, ease: "linear" }) as const;

test.describe("animation schema", () => {
  test("rejects an unknown preset and out-of-range durations", () => {
    expect(
      effectSchema.safeParse({ preset: "spin", duration: 1 }).success,
    ).toBe(false);
    expect(
      effectSchema.safeParse({ preset: "fade", duration: 0.05 }).success,
    ).toBe(false);
    expect(
      effectSchema.safeParse({ preset: "fade", duration: 5 }).success,
    ).toBe(false);
  });

  test("ease defaults to easeOut and an empty animation is valid", () => {
    expect(effectSchema.parse({ preset: "fade", duration: 1 }).ease).toBe(
      "easeOut",
    );
    expect(animationSchema.safeParse({}).success).toBe(true);
  });
});

test.describe("poseAt", () => {
  test("an object without animation rests as the same frozen pose", () => {
    expect(poseAt(clip({}), 3)).toBe(REST_POSE);
    expect(Object.isFrozen(REST_POSE)).toBe(true);
  });

  test("fade in goes from clear to solid and then rests", () => {
    const object = clip({ in: linear("fade") });
    expect(poseAt(object, 2).opacity).toBe(0);
    expect(poseAt(object, 2.5).opacity).toBeCloseTo(0.5);
    expect(poseAt(object, 3)).toBe(REST_POSE);
    expect(poseAt(object, 4)).toBe(REST_POSE);
  });

  test("slides come in from, and leave towards, their direction", () => {
    const up = clip({ in: linear("slideUp"), out: linear("slideUp") });
    expect(poseAt(up, 2)).toMatchObject({ dy: 100, opacity: 0 });
    expect(poseAt(up, 2.5).dy).toBeCloseTo(50);
    expect(poseAt(up, 4)).toBe(REST_POSE);
    expect(poseAt(up, 5)).toMatchObject({ dy: -100, opacity: 0 });
    expect(poseAt(clip({ in: linear("slideDown") }), 2).dy).toBe(-100);
    expect(poseAt(clip({ in: linear("slideLeft") }), 2).dx).toBe(200);
    expect(poseAt(clip({ in: linear("slideRight") }), 2).dx).toBe(-200);
    expect(poseAt(clip({ out: linear("slideLeft") }), 5).dx).toBe(-200);
    expect(poseAt(clip({ out: linear("slideRight") }), 5).dx).toBe(200);
  });

  test("zoom runs between half size and full size", () => {
    expect(poseAt(clip({ in: linear("zoom") }), 2).scale).toBe(0.5);
    expect(poseAt(clip({ out: linear("zoom") }), 5).scale).toBe(0.5);
  });

  test("times outside the clip clamp to the ends of the effects", () => {
    const object = clip({ in: linear("fade"), out: linear("fade") });
    expect(poseAt(object, 0).opacity).toBe(0);
    expect(poseAt(object, 9).opacity).toBe(0);
  });

  test("an entrance and an exit that overlap multiply", () => {
    const object = clip(
      { in: linear("fade"), out: linear("fade") },
      { duration: 1 },
    );
    expect(poseAt(object, 2.5).opacity).toBeCloseTo(0.25);
  });

  test("the eases", () => {
    const at = (ease: "easeOut" | "easeInOut") =>
      poseAt(clip({ in: { preset: "fade", duration: 1, ease } }), 2.5).opacity;
    expect(at("easeOut")).toBeCloseTo(0.875);
    expect(at("easeInOut")).toBeCloseTo(0.5);
    let last = -1;
    for (let t = 0; t <= 1; t += 0.1) {
      const value = poseAt(
        clip({ in: { preset: "fade", duration: 1, ease: "easeInOut" } }),
        2 + t,
      ).opacity;
      expect(value).toBeGreaterThanOrEqual(last);
      last = value;
    }
  });
});

test("the worker that renders frames runs the same eases", async ({ page }) => {
  await page.goto("/");
  const ink = await page.evaluate(async () => {
    const { createWorkerRenderer } =
      await import("/src/features/studio-v2/services/frame-renderer.ts");
    const { createIconObject } =
      await import("/src/features/studio-v2/objects/icon/icon-model.ts");
    const size = { width: 400, height: 400 };
    const icon = {
      ...createIconObject("Heart", size, { start: 0, duration: 4 }),
      color: "#000000",
      animation: { in: { preset: "fade", duration: 1, ease: "easeOut" } },
    };
    const renderer = createWorkerRenderer();
    // The mean darkness of the frame: an icon half faded in is lighter than one at rest.
    const darkness = async (time: number) => {
      const bitmap = await renderer.render({
        document: { fps: 30, duration: 4, objects: [icon] } as never,
        ...size,
        maxSide: 400,
        time,
      });
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let sum = 0;
      for (let index = 0; index < data.length; index += 4)
        sum += 255 - data[index];
      return sum;
    };
    try {
      return { half: await darkness(0.5), rest: await darkness(2) };
    } finally {
      renderer.dispose();
    }
  });
  expect(ink.rest).toBeGreaterThan(0);
  // easeOut at half its time is 0.875 of the way in.
  expect(ink.half / ink.rest).toBeCloseTo(0.875, 1);
});
