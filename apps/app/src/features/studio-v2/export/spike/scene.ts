import type { DesignDocument } from "../../model/document";
import { createIconObject } from "../../objects/icon/icon-model";
import { createTextObject } from "../../objects/text/text-model";

const TEXTS = ["سلام دنیا", "پرپیکس", "ویدیوی آزمایشی", "۱۴۰۵"];
const ICONS = ["Heart", "Star", "Sun", "Moon"];

/** The reference scene of the spike: four Persian texts, four icons and one object that moves in. */
export const referenceScene = (
  width: number,
  height: number,
  duration: number,
): DesignDocument => {
  const size = { width, height };
  const timing = { start: 0, duration };
  const texts = TEXTS.map((text, index) => ({
    ...createTextObject(text, size, timing),
    x: width / 2,
    y: (height * (index + 1)) / 5,
  }));
  const icons = ICONS.map((icon, index) => ({
    ...createIconObject(icon, size, timing),
    x: (width * (index + 1)) / 5,
    y: height * 0.85,
  }));
  const moving = {
    ...createIconObject("Heart", size, timing),
    animation: {
      in: {
        preset: "slideUp" as const,
        duration: duration / 2,
        ease: "easeOut" as const,
      },
    },
  };
  return { fps: 30, duration, objects: [...texts, ...icons, moving] };
};
