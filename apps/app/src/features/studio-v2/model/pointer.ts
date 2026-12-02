/** Whether the main pointer is a finger. Things to hit are made larger for one, read once as it does not change. */
export const COARSE_POINTER =
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(pointer: coarse)").matches;
