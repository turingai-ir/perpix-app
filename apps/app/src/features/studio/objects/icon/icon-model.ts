import { z } from "zod";

import { DEFAULT_COLOR } from "../../model/palette";
import type { Timing } from "../../model/timeline";
import { BASE_DEFAULTS, baseObjectSchema, type CanvasSize } from "../base";

export const iconObjectSchema = baseObjectSchema.extend({
  kind: z.literal("icon"),
  /** The name the icon catalog knows it by. */
  icon: z.string(),
  color: z.string(),
});
export type IconObject = z.infer<typeof iconObjectSchema>;

export const MIN_ICON_SIZE = 16;

/** A new icon starts a fifth of the shorter side wide, in the middle of the canvas, when `timing` says. */
export const createIconObject = (
  icon: string,
  canvas: CanvasSize,
  timing: Timing,
): IconObject => {
  const size = Math.max(
    MIN_ICON_SIZE,
    Math.round(Math.min(canvas.width, canvas.height) / 5),
  );
  return {
    id: crypto.randomUUID(),
    kind: "icon",
    icon,
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: size,
    height: size,
    rotation: 0,
    ...BASE_DEFAULTS,
    color: DEFAULT_COLOR,
    ...timing,
  };
};
