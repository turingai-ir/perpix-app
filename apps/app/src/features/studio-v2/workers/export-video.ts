import {
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  WebMOutputFormat,
  getFirstEncodableVideoCodec,
  type VideoCodec,
} from "mediabunny";

import { frameTime, planExport } from "../model/export-plan";
import { loadPainterResources } from "../objects/painters";
import { createDocumentPainter } from "../renderer/document-painter";
import type { ExportRequest, ExportResult } from "./export-api";

export class ExportCancelled extends Error {
  constructor() {
    super("The export was cancelled");
    this.name = "ExportCancelled";
  }
}

export class ExportUnsupported extends Error {
  constructor() {
    super("This browser cannot encode a video of this design");
    this.name = "ExportUnsupported";
  }
}

const FORMATS = {
  mp4: {
    create: () => new Mp4OutputFormat({ fastStart: "in-memory" }),
    codecs: ["avc"] as VideoCodec[],
    mimeType: "video/mp4",
  },
  webm: {
    create: () => new WebMOutputFormat(),
    codecs: ["vp9", "vp8"] as VideoCodec[],
    mimeType: "video/webm",
  },
};

/**
 * Paints each frame of the design on an `OffscreenCanvas` with the same drawing code as the editor and encodes
 * it with WebCodecs, so the page's thread is not used. `isCancelled` is asked between frames.
 */
export async function exportVideo(
  request: ExportRequest,
  onProgress: (percent: number) => void,
  isCancelled: () => boolean,
): Promise<ExportResult> {
  const plan = planExport(
    {
      width: request.width,
      height: request.height,
      duration: request.document.duration,
    },
    request.document.fps,
  );
  const format = FORMATS[request.format];
  const codec = await getFirstEncodableVideoCodec(format.codecs, {
    width: plan.width,
    height: plan.height,
  });
  if (!codec) throw new ExportUnsupported();

  await loadPainterResources();
  const canvas = new OffscreenCanvas(plan.width, plan.height);
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new ExportUnsupported();

  const target = new BufferTarget();
  const output = new Output({ format: format.create(), target });
  const video = new CanvasSource(canvas, {
    codec,
    bitrate: QUALITY_HIGH,
    keyFrameInterval: 2,
  });
  output.addVideoTrack(video, { frameRate: plan.fps });

  // The still objects at the bottom are painted once for each stretch in which they stay the same.
  const painter = createDocumentPainter(request.document, request, {
    scale: plan.scale,
  });
  let lastPercent = -1;
  try {
    await output.start();
    for (let index = 0; index < plan.frames; index++) {
      if (isCancelled()) throw new ExportCancelled();
      context.setTransform(plan.scale, 0, 0, plan.scale, 0, 0);
      painter.paint(
        context,
        // The last frame is held just inside the design, so what runs to its end is on it.
        Math.min(frameTime(index, plan), request.document.duration),
      );
      await video.add(frameTime(index, plan), 1 / plan.fps);
      const percent = Math.min(99, Math.floor((index * 100) / plan.frames));
      if (percent !== lastPercent) {
        lastPercent = percent;
        onProgress(percent);
      }
    }
    video.close();
    await output.finalize();
  } catch (error) {
    await output.cancel().catch(() => {});
    throw error;
  } finally {
    painter.dispose();
  }
  if (!target.buffer) throw new ExportUnsupported();
  onProgress(100);
  return { buffer: target.buffer, mimeType: format.mimeType };
}
