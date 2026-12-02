import { z } from "zod";

export const ANIMATION_PRESETS = [
  "fade",
  "slideUp",
  "slideDown",
  "slideLeft",
  "slideRight",
  "zoom",
] as const;
export const ANIMATION_EASES = ["linear", "easeOut", "easeInOut"] as const;
export const MIN_EFFECT = 0.1;
export const MAX_EFFECT = 3;
export const DEFAULT_EFFECT_DURATION = 0.6;

export const effectSchema = z.object({
  preset: z.enum(ANIMATION_PRESETS),
  /** In seconds. */
  duration: z.number().min(MIN_EFFECT).max(MAX_EFFECT),
  ease: z.enum(ANIMATION_EASES).default("easeOut"),
});

/** How an object comes in and goes out of the design; either end may be left plain. */
export const animationSchema = z.object({
  in: effectSchema.optional(),
  out: effectSchema.optional(),
});
export type Effect = z.infer<typeof effectSchema>;
export type Animation = z.infer<typeof animationSchema>;
