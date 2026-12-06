import { registerMp3Encoder } from "@mediabunny/mp3-encoder";
import {
  AudioSampleSource,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  QUALITY_LOW,
  QUALITY_MEDIUM,
  WebMOutputFormat,
  canEncodeAudio,
  getFirstEncodableAudioCodec,
  getFirstEncodableVideoCodec,
  type AudioCodec,
  type VideoCodec,
} from "mediabunny";

import { frameTime, planExport } from "../model/export-plan";
import {
  DEFAULT_EXPORT_QUALITY,
  QUALITY_MAX_SIDE,
} from "../model/export-quality";
import { loadPainterResources } from "../objects/painters";
import { createDocumentPainter } from "../renderer/document-painter";
import type { ExportRequest, ExportResult } from "./export-api";
import { MIX_CHANNELS, MIX_RATE, createAudioMixer } from "./export-audio";
import type { AudioFeedHost } from "./audio-feed";
import { createExportTarget } from "./export-target";
import { createFrameFeeder } from "./export-frames";

/** What each quality asks of the encoder: a smaller picture needs less to look as good. */
const VIDEO_BITRATE = {
  high: QUALITY_HIGH,
  medium: QUALITY_MEDIUM,
  low: QUALITY_LOW,
};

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
    // Written to OPFS as it is made, the index goes at the end: putting it first would hold the file in memory.
    create: (streamed: boolean) =>
      new Mp4OutputFormat({ fastStart: streamed ? false : "in-memory" }),
    codecs: ["avc"] as VideoCodec[],
    // Safari has no AAC encoder in some versions; MP3 is then encoded in WebAssembly.
    audioCodecs: ["aac", "mp3"] as AudioCodec[],
    mimeType: "video/mp4",
  },
  webm: {
    create: (_streamed: boolean) => new WebMOutputFormat(),
    codecs: ["vp9", "vp8"] as VideoCodec[],
    audioCodecs: ["opus", "vorbis"] as AudioCodec[],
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
  audioHost: AudioFeedHost | null = null,
): Promise<ExportResult> {
  const quality = request.quality ?? DEFAULT_EXPORT_QUALITY;
  const plan = planExport(
    {
      width: request.width,
      height: request.height,
      duration: request.document.duration,
    },
    request.document.fps,
    QUALITY_MAX_SIDE[quality],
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

  const file = await createExportTarget();
  const output = new Output({
    format: format.create(file.streamed),
    target: file.target,
  });
  const video = new CanvasSource(canvas, {
    codec,
    bitrate: VIDEO_BITRATE[quality],
    keyFrameInterval: 2,
  });
  output.addVideoTrack(video, { frameRate: plan.fps });

  const frames = await createFrameFeeder(
    request.document,
    request.media,
    plan.scale,
  );
  const mixer = await createAudioMixer(
    request.document,
    request.media,
    audioHost,
  );
  let sound: AudioSampleSource | null = null;
  if (mixer.audible) {
    if (!(await canEncodeAudio("mp3"))) registerMp3Encoder();
    const audioCodec = await getFirstEncodableAudioCodec(format.audioCodecs, {
      numberOfChannels: MIX_CHANNELS,
      sampleRate: MIX_RATE,
    });
    if (audioCodec) {
      sound = new AudioSampleSource({
        codec: audioCodec,
        bitrate: QUALITY_HIGH,
      });
      output.addAudioTrack(sound);
    }
  }

  // The still objects at the bottom are painted once for each stretch in which they stay the same.
  const painter = createDocumentPainter(request.document, request, {
    scale: plan.scale,
  });
  let lastPercent = -1;
  try {
    await output.start();
    for (let index = 0; index < plan.frames; index++) {
      if (isCancelled()) throw new ExportCancelled();
      // The last frame is held just inside the design, so what runs to its end is on it.
      const time = Math.min(frameTime(index, plan), request.document.duration);
      await frames.prepare(time);
      context.setTransform(plan.scale, 0, 0, plan.scale, 0, 0);
      painter.paint(context, time);
      await video.add(frameTime(index, plan), 1 / plan.fps);
      if (sound) await mixer.mixUntil(frameTime(index + 1, plan), sound);
      const percent = Math.min(99, Math.floor((index * 100) / plan.frames));
      if (percent !== lastPercent) {
        lastPercent = percent;
        onProgress(percent);
      }
    }
    video.close();
    if (sound) {
      await mixer.mixUntil(request.document.duration, sound);
      sound.close();
    }
    await output.finalize();
  } catch (error) {
    await output.cancel().catch(() => {});
    await file.abort();
    throw error;
  } finally {
    painter.dispose();
    frames.dispose();
    mixer.dispose();
  }
  const written = await file.finish();
  onProgress(100);
  return {
    ...written,
    mimeType: format.mimeType,
    silent: mixer.audible && !sound,
  };
}
