import type { SubjectMask } from "@perpix/caption-renderer";

import { createSegmenter, type Segmenter } from "../matte/segmenter";

export interface MatteRequest {
  token: number;
  frame: ImageBitmap;
}

export type MatteReply =
  | { token: number; mask: SubjectMask }
  | { token: number; error: string };

let segmenter: Promise<Segmenter> | null = null;

self.onmessage = async (event: MessageEvent<MatteRequest>) => {
  const { token, frame } = event.data;
  try {
    segmenter ??= createSegmenter();
    const mask = (await segmenter).segment(frame);
    const reply: MatteReply = { token, mask };
    self.postMessage(reply, { transfer: [mask.data.buffer] });
  } catch (error) {
    const reply: MatteReply = { token, error: String(error) };
    self.postMessage(reply);
  } finally {
    frame.close();
  }
};
