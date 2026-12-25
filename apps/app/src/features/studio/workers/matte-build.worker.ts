import type { MediaFile } from "../services/media-file";
import { CanvasSink } from "mediabunny";

import { MATTE_FPS, type MatteTrack } from "../matte/matte-track";
import { createSegmenter, MATTE_SIZE } from "../matte/segmenter";
import { openVideo } from "../services/media-input";

export interface MatteBuildRequest {
  file: MediaFile;
}

export type MatteBuildReply =
  | { progress: number }
  | { track: MatteTrack }
  | { error: string };

const reply = (message: MatteBuildReply, transfer: Transferable[] = []) =>
  self.postMessage(message, { transfer });

/**
 * Finds the people in a whole video, one picture every `1 / MATTE_FPS` seconds, and answers with all the masks
 * at once. The editor then plays from them instead of analysing while the video plays.
 */
async function build(file: MediaFile) {
  const input = openVideo(file);
  const segmenter = await createSegmenter();
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) throw new Error("No video track");
    const duration = await input.computeDuration();
    const scale = Math.min(
      1,
      MATTE_SIZE / Math.max(video.displayWidth, video.displayHeight),
    );
    const sink = new CanvasSink(video, {
      width: Math.max(2, Math.round(video.displayWidth * scale)),
      height: Math.max(2, Math.round(video.displayHeight * scale)),
      fit: "fill",
      poolSize: 2,
    });
    const count = Math.max(1, Math.ceil(duration * MATTE_FPS));
    const times = Array.from({ length: count }, (_, i) => i / MATTE_FPS);
    let data: Uint8Array | null = null;
    let width = 0;
    let height = 0;
    let index = 0;
    for await (const wrapped of sink.canvasesAtTimestamps(times)) {
      if (wrapped) {
        const mask = segmenter.segment(wrapped.canvas as OffscreenCanvas);
        if (!data) {
          width = mask.width;
          height = mask.height;
          data = new Uint8Array(width * height * count);
        }
        if (mask.width === width && mask.height === height) {
          data.set(mask.data, index * width * height);
        }
      } else if (data && index > 0) {
        // No picture at this moment: keep the mask before it.
        const size = width * height;
        data.copyWithin(index * size, (index - 1) * size, index * size);
      }
      index += 1;
      if (index % 10 === 0) reply({ progress: index / count });
    }
    if (!data) throw new Error("No frames");
    reply({ track: { fps: MATTE_FPS, width, height, count, data } }, [
      data.buffer,
    ]);
  } finally {
    segmenter.close();
    input.dispose();
  }
}

self.onmessage = (event: MessageEvent<MatteBuildRequest>) => {
  build(event.data.file).catch((error) => reply({ error: String(error) }));
};
