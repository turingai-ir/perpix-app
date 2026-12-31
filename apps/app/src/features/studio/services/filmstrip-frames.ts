import type { MediaFile } from "../storage/media-file";
import { CanvasSink } from "mediabunny";

import { BAR_HEIGHT } from "../model/timeline-style";
import { openVideo } from "./media-input";

/** The most frames taken from one video, whatever its length: enough for a strip, little memory. */
const MAX_FRAMES = 40;
/** Frames are decoded twice the bar's height, for sharp screens. */
const FRAME_HEIGHT = BAR_HEIGHT * 2;

/** A video's frames at even steps through its file. */
export interface StripFrames {
  frames: CanvasImageSource[];
  /** Seconds between two frames. */
  step: number;
  width: number;
  height: number;
}

/** Decodes the frames of a strip; `null` when the browser cannot decode the video. Runs anywhere mediabunny does. */
export async function decodeStripFrames(
  file: MediaFile,
): Promise<StripFrames | null> {
  const input = openVideo(file);
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) return null;
    const length = await input.computeDuration();
    const count = Math.max(1, Math.min(MAX_FRAMES, Math.ceil(length)));
    const step = length / count;
    const height = FRAME_HEIGHT;
    const width = Math.round(
      (height * track.displayWidth) / track.displayHeight,
    );
    const sink = new CanvasSink(track, { width, height, fit: "fill" });
    const frames: CanvasImageSource[] = [];
    const times = Array.from({ length: count }, (_, index) => index * step);
    for await (const frame of sink.canvasesAtTimestamps(times)) {
      if (frame) frames.push(frame.canvas);
    }
    return frames.length ? { frames, step, width, height } : null;
  } catch {
    // Without its frames a clip is still shown, in its colour.
    return null;
  } finally {
    input.dispose();
  }
}
