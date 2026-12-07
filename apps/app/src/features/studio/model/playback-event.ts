/** What a video's decoder tells about how it is doing. Carries nothing of the user's: no names, no ids. */
export type PlaybackEvent =
  | { type: "window"; lateShare: number; side: number }
  | { type: "downscale"; side: number }
  | { type: "retry" }
  | { type: "failed" };
