/** What a video's player tells about how it is doing. Carries nothing of the user's: no names, no ids. */
export type PlaybackEvent =
  | { type: "window"; lateShare: number; side: number }
  | { type: "downscale"; side: number }
  | { type: "retry" }
  | { type: "failed" }
  /** The `<video>` element's picture over a window: its average distance from the clock, and its dropped frames. */
  | { type: "sync"; drift: number; dropShare: number | null }
  /** The `<video>` element ran out of data while playing. */
  | { type: "stall" }
  /** The `<video>` element was too far from the clock to catch up and was moved. */
  | { type: "resync" }
  /** The `<video>` element could not play the file; the frame decoder takes over. */
  | { type: "fallback" };
