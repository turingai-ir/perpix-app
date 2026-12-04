import type { Easing } from "motion/react";

/** Easings for `motion`'s `animate`, as the cubic curves they are known by. `backOut` is built into motion. */
export const EASE = {
  power2Out: [0.25, 0.46, 0.45, 0.94],
  power3Out: [0.215, 0.61, 0.355, 1],
  power4In: [0.895, 0.03, 0.685, 0.22],
} as const satisfies Record<string, Easing>;
