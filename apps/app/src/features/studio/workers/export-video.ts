import { registerMp3Encoder } from "@mediabunny/mp3-encoder";
import {
  AudioSampleSource,
  BufferTarget,
  CanvasSource,
  EncodedAudioPacketSource,
  EncodedPacketSink,
  EncodedVideoPacketSource,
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
import { registerFonts } from "../objects/caption/font-registry";
import { registerImages } from "../objects/image/image-registry";
import { loadPainterResources } from "../objects/painters";
import { createDocumentPainter } from "../renderer/document-painter";
import type { ExportRequest, ExportResult } from "./export-api";
import { MIX_CHANNELS, MIX_RATE, createAudioMixer } from "./export-audio";
import type { AudioFeedHost } from "./audio-feed";
import { createExportTarget } from "./export-target";
import { createFrameFeeder } from "./export-frames";
import { jobKey, openJob } from "./export-job";
import { openVideo } from "../services/media-input";

/** What each quality asks of the encoder: a smaller picture needs less to look as good. */
const VIDEO_BITRATE = {
  ultra: QUALITY_HIGH,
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

/** How much of the video is made, and kept, at a time: a stop costs at most this much work. */
const PART_SECONDS = 10;
/** The share of the progress that the sound, the picture and the joining each take. */
const SOUND_SHARE = 4;
const JOIN_SHARE = 3;

/**
 * Paints each frame of the design on an `OffscreenCanvas` with the same drawing code as the editor and encodes
 * it with WebCodecs, so the page's thread is not used. `isCancelled` is asked between frames.
 *
 * The sound and then the picture, a piece of ten seconds at a time, are each finished and kept on the device
 * before the next is begun, and the file is made at the end by joining them without encoding anything again.
 * An export that is cut short (the tab closed, the browser ended the page) is taken up from its last finished
 * piece the next time the same design is exported; one the user cancels is thrown away.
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
    request.fps ?? request.document.fps,
    QUALITY_MAX_SIDE[quality],
  );
  const format = FORMATS[request.format];
  const codec = await getFirstEncodableVideoCodec(format.codecs, {
    width: plan.width,
    height: plan.height,
  });
  if (!codec) throw new ExportUnsupported();

  await registerFonts(request.fonts);
  await loadPainterResources();
  await registerImages(request.document.objects);
  const canvas = new OffscreenCanvas(plan.width, plan.height);
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new ExportUnsupported();

  const mixer = await createAudioMixer(
    request.document,
    request.media,
    audioHost,
    request.sound,
  );
  let audioCodec: AudioCodec | null = null;
  if (mixer.audible) {
    if (!(await canEncodeAudio("mp3"))) registerMp3Encoder();
    audioCodec = await getFirstEncodableAudioCodec(format.audioCodecs, {
      numberOfChannels: MIX_CHANNELS,
      sampleRate: MIX_RATE,
    });
  }

  const key = await jobKey({
    document: request.document,
    width: plan.width,
    height: plan.height,
    fps: plan.fps,
    format: request.format,
    media: Object.entries(request.media).map(([id, blob]) => [id, blob.size]),
    sound: Object.entries(request.sound ?? {}).map(([id, blob]) => [
      id,
      blob.size,
    ]),
  });
  const job = await openJob(key, codec, audioCodec);
  const { manifest } = job;
  const perPart = Math.max(1, Math.round(PART_SECONDS * plan.fps));
  const partCount = Math.ceil(plan.frames / perPart);
  const soundShare = audioCodec ? SOUND_SHARE : 0;
  const pictureShare = 100 - soundShare - JOIN_SHARE;
  // The page is told once for each whole percent: more would render the editor for every frame.
  let lastPercent = -1;
  const report = (done: number) => {
    const percent = Math.min(99, Math.floor(done));
    if (percent === lastPercent) return;
    lastPercent = percent;
    onProgress(percent);
  };

  const frames = await createFrameFeeder(
    request.document,
    request.media,
    plan.scale,
  );
  // The still objects at the bottom are painted once for each stretch in which they stay the same.
  const painter = createDocumentPainter(request.document, request, {
    scale: plan.scale,
  });
  try {
    if (job.resumed) {
      report(
        (manifest.audio ? soundShare : 0) +
          (manifest.parts / partCount) * pictureShare,
      );
    }

    if (audioCodec && !manifest.audio) {
      const output = new Output({
        format: format.create(false),
        target: new BufferTarget(),
      });
      const sound = new AudioSampleSource({
        codec: audioCodec,
        bitrate: QUALITY_HIGH,
      });
      output.addAudioTrack(sound);
      await output.start();
      for (
        let second = 1;
        second <= Math.ceil(plan.frames / plan.fps);
        second++
      ) {
        if (isCancelled()) throw new ExportCancelled();
        await mixer.mixUntil(second, sound);
        report((second / Math.ceil(plan.frames / plan.fps)) * soundShare);
      }
      await mixer.mixUntil(request.document.duration, sound);
      sound.close();
      await output.finalize();
      const { buffer } = output.target as BufferTarget;
      if (!buffer) throw new Error("The sound has no bytes");
      await job.write("audio", new Uint8Array(buffer));
      manifest.audio = true;
      await job.save();
    }

    for (let part = manifest.parts; part < partCount; part++) {
      const first = part * perPart;
      const last = Math.min(plan.frames, first + perPart);
      const output = new Output({
        format: format.create(false),
        target: new BufferTarget(),
      });
      const video = new CanvasSource(canvas, {
        codec,
        bitrate: VIDEO_BITRATE[quality],
        keyFrameInterval: 2,
      });
      output.addVideoTrack(video, { frameRate: plan.fps });
      await output.start();
      for (let index = first; index < last; index++) {
        if (isCancelled()) throw new ExportCancelled();
        // The last frame is held just inside the design, so what runs to its end is on it.
        const time = Math.min(
          frameTime(index, plan),
          request.document.duration,
        );
        await frames.prepare(time);
        context.setTransform(plan.scale, 0, 0, plan.scale, 0, 0);
        painter.paint(context, time);
        // Each piece is a video of its own, counting from zero; it is moved to its place when they are joined.
        await video.add((index - first) / plan.fps, 1 / plan.fps);
        report(soundShare + (index / plan.frames) * pictureShare);
      }
      video.close();
      await output.finalize();
      const { buffer } = output.target as BufferTarget;
      if (!buffer) throw new Error("The piece has no bytes");
      await job.write(`v-${part}`, new Uint8Array(buffer));
      manifest.parts = part + 1;
      await job.save();
    }

    const written = await join(job, manifest, {
      codec,
      format: request.format,
      fps: plan.fps,
      perPart,
      partCount,
      hasSound: !!audioCodec,
    });
    await job.discard();
    onProgress(100);
    return {
      ...written,
      mimeType: format.mimeType,
      silent: mixer.audible && !audioCodec,
    };
  } catch (error) {
    // The user's own cancel, or a browser that cannot do it, leaves nothing to go on from; a stop in between does.
    if (error instanceof ExportCancelled || error instanceof ExportUnsupported)
      await job.discard();
    throw error;
  } finally {
    painter.dispose();
    frames.dispose();
    mixer.dispose();
  }
}

/** Joins the finished pieces of picture and the sound into the file, as they are, without encoding anything again. */
async function join(
  job: Awaited<ReturnType<typeof openJob>>,
  manifest: { audio: boolean },
  options: {
    codec: VideoCodec;
    format: ExportRequest["format"];
    fps: number;
    perPart: number;
    partCount: number;
    hasSound: boolean;
  },
) {
  const format = FORMATS[options.format];
  const file = await createExportTarget();
  const output = new Output({
    format: format.create(file.streamed),
    target: file.target,
  });
  const picture = new EncodedVideoPacketSource(options.codec);
  output.addVideoTrack(picture, { frameRate: options.fps });
  let sound: EncodedAudioPacketSource | null = null;
  let soundInput: ReturnType<typeof openVideo> | null = null;
  try {
    const soundFile =
      options.hasSound && manifest.audio ? await job.read("audio") : null;
    const soundTrack = soundFile
      ? await (soundInput = openVideo(soundFile)).getPrimaryAudioTrack()
      : null;
    if (soundTrack?.codec) {
      sound = new EncodedAudioPacketSource(soundTrack.codec);
      output.addAudioTrack(sound);
    }
    await output.start();

    let first = true;
    for (let part = 0; part < options.partCount; part++) {
      const piece = await job.read(`v-${part}`);
      if (!piece) throw new Error("A piece of the video is missing");
      const input = openVideo(piece);
      try {
        const track = await input.getPrimaryVideoTrack();
        if (!track) throw new Error("A piece of the video has no picture");
        const config = await track.getDecoderConfig();
        const offset = (part * options.perPart) / options.fps;
        for await (const packet of new EncodedPacketSink(track).packets()) {
          await picture.add(
            packet.clone({ timestamp: packet.timestamp + offset }),
            first && config ? { decoderConfig: config } : undefined,
          );
          first = false;
        }
      } finally {
        input.dispose();
      }
    }
    picture.close();

    if (sound && soundTrack) {
      const config = await soundTrack.getDecoderConfig();
      let firstSound = true;
      for await (const packet of new EncodedPacketSink(soundTrack).packets()) {
        await sound.add(
          packet,
          firstSound && config ? { decoderConfig: config } : undefined,
        );
        firstSound = false;
      }
      sound.close();
    }
    await output.finalize();
  } catch (error) {
    await output.cancel().catch(() => {});
    await file.abort();
    throw error;
  } finally {
    soundInput?.dispose();
  }
  return file.finish();
}
