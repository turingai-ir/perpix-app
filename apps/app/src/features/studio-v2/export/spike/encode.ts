import { loadPainterResources } from "../../objects/painters";
import { createDocumentPainter } from "../../renderer/document-painter";
import type { EncodeJob, EncodeOutcome, RawPacket } from "./spike-api";
import { referenceScene } from "./scene";

/** Frames that may wait in the encoder before painting stops for it. */
const QUEUE_LIMIT = 4;

const copyBytes = (source: AllowSharedBufferSource): ArrayBuffer => {
  const view = ArrayBuffer.isView(source)
    ? new Uint8Array(source.buffer, source.byteOffset, source.byteLength)
    : new Uint8Array(source);
  return view.slice().buffer;
};

const heap = (): number | null => {
  const memory = (performance as { memory?: { usedJSHeapSize: number } })
    .memory;
  return memory ? memory.usedJSHeapSize : null;
};

const message = (error: unknown) =>
  error instanceof Error ? `${error.name}: ${error.message}` : String(error);

/**
 * Paints the reference scene `job.frames` times and encodes it with a `VideoEncoder` of its own, to see what the
 * device can do. It never throws: a failure is returned with the stage it happened in.
 */
export async function encodeScene(
  job: EncodeJob,
  onFrame?: (frames: number) => void,
): Promise<EncodeOutcome> {
  await loadPainterResources();
  const outcome: EncodeOutcome = {
    ok: false,
    frames: 0,
    fps: 0,
    decoder: null,
    packets: [],
    memory: null,
  };
  let failure: unknown = null;
  const packets: RawPacket[] = [];
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const config = meta?.decoderConfig;
      if (config && !outcome.decoder) {
        outcome.decoder = {
          codec: config.codec,
          codedWidth: config.codedWidth,
          codedHeight: config.codedHeight,
          description: config.description
            ? copyBytes(config.description)
            : null,
        };
      }
      if (!job.keepPackets) return;
      const data = new ArrayBuffer(chunk.byteLength);
      chunk.copyTo(data);
      packets.push({
        data,
        type: chunk.type,
        timestamp: chunk.timestamp,
        duration: chunk.duration ?? Math.round(1e6 / job.fps),
      });
    },
    error: (error) => {
      failure = error;
    },
  });
  try {
    encoder.configure({
      codec: job.codec,
      width: job.width,
      height: job.height,
      bitrate: job.bitrate,
      framerate: job.fps,
      hardwareAcceleration: job.hardware,
    });
  } catch (error) {
    encoder.close();
    return { ...outcome, stage: "configure", error: message(error) };
  }

  const canvas = new OffscreenCanvas(job.width, job.height);
  const context = canvas.getContext("2d", { alpha: false });
  if (!context)
    return { ...outcome, stage: "configure", error: "no 2d context" };
  const scene = referenceScene(job.width, job.height, job.frames / job.fps);
  const painter = createDocumentPainter(scene, job, { scale: 1 });
  const started = performance.now();
  try {
    for (let index = 0; index < job.frames && !failure; index += 1) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      painter.paint(context, index / job.fps);
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round((index * 1e6) / job.fps),
        duration: Math.round(1e6 / job.fps),
      });
      encoder.encode(frame, { keyFrame: index % (job.fps * 2) === 0 });
      frame.close();
      while (encoder.encodeQueueSize > QUEUE_LIMIT && !failure)
        await new Promise((resolve) =>
          encoder.addEventListener("dequeue", resolve, { once: true }),
        );
      outcome.frames = index + 1;
      onFrame?.(outcome.frames);
    }
    if (!failure) await encoder.flush();
  } catch (error) {
    failure = failure ?? error;
  } finally {
    painter.dispose();
    if (encoder.state !== "closed") encoder.close();
  }
  const seconds = (performance.now() - started) / 1000;
  outcome.fps = outcome.frames / seconds;
  outcome.memory = heap();
  outcome.packets = packets;
  if (failure) return { ...outcome, stage: "encode", error: message(failure) };
  return { ...outcome, ok: true };
}
