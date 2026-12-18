import {
  AudioBufferSource,
  BufferTarget,
  Mp3OutputFormat,
  Output,
} from "mediabunny";
import { registerMp3Encoder } from "@mediabunny/mp3-encoder";
import type { FFmpeg } from "@ffmpeg/ffmpeg";
import { computeBlobFingerprint as fingerprintVideo } from "@/shared/lib/worker/media-utility-client";
import type { LocalAudioResult } from "./local-audio";
import type { ProbedVideo } from "./video-probe";

const MAX_AUDIO_SECONDS = 30 * 60;

const parseFfmpegDurationSeconds = (logs: readonly string[]): number | null => {
  for (const line of logs) {
    const match = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(line);
    if (!match) continue;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    const seconds = Number(match[3]);
    return hours * 3600 + minutes * 60 + seconds;
  }
  return null;
};

let instancePromise: Promise<FFmpeg> | null = null;
let jobQueue: Promise<unknown> = Promise.resolve();
let jobCounter = 0;

async function loadFfmpeg(): Promise<FFmpeg> {
  if (!instancePromise) {
    instancePromise = (async () => {
      const [
        { FFmpeg: FFmpegClass },
        { default: coreURL },
        { default: wasmURL },
        { default: classWorkerURL },
      ] = await Promise.all([
        import("@ffmpeg/ffmpeg"),
        import("@ffmpeg/core?url"),
        import("@ffmpeg/core/wasm?url"),
        import("@ffmpeg/ffmpeg/worker?url"),
      ]);
      const ffmpeg = new FFmpegClass();
      await ffmpeg.load({ coreURL, wasmURL, classWorkerURL });
      return ffmpeg;
    })().catch((error: unknown) => {
      instancePromise = null;
      throw error;
    });
  }
  return instancePromise;
}

function runExclusive<T>(task: (ffmpeg: FFmpeg) => Promise<T>): Promise<T> {
  const next = jobQueue.then(async () => {
    const ffmpeg = await loadFfmpeg();
    return task(ffmpeg);
  });
  jobQueue = next.catch(() => {});
  return next;
}

const extensionOf = (name: string): string => {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return "";
  const ext = name.slice(dot).toLowerCase();
  return /^\.[a-z0-9]{1,8}$/.test(ext) ? ext : "";
};

const toArrayBufferBytes = (
  data: Uint8Array | string,
): Uint8Array<ArrayBuffer> | null => {
  if (!(data instanceof Uint8Array) || data.byteLength === 0) return null;
  const copy = new Uint8Array(new ArrayBuffer(data.byteLength));
  copy.set(data);
  return copy;
};

const mp4FileName = (name: string): string => {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  return `${base}.mp4`;
};

async function encodeWavToMp3(wavBytes: Uint8Array<ArrayBuffer>): Promise<{
  audio: ArrayBuffer;
  tooLong: boolean;
} | null> {
  if (typeof AudioContext === "undefined") return null;
  const context = new AudioContext({ sampleRate: 16_000 });
  try {
    const decoded = await context.decodeAudioData(wavBytes.buffer.slice(0));
    if (decoded.duration >= MAX_AUDIO_SECONDS) {
      return { audio: new ArrayBuffer(0), tooLong: true };
    }
    registerMp3Encoder();
    const target = new BufferTarget();
    const output = new Output({ format: new Mp3OutputFormat(), target });
    const source = new AudioBufferSource({ codec: "mp3", bitrate: 32_000 });
    output.addAudioTrack(source);
    await output.start();
    await source.add(decoded);
    source.close();
    await output.finalize();
    if (!target.buffer?.byteLength) return null;
    return { audio: target.buffer, tooLong: false };
  } catch {
    return null;
  } finally {
    await context.close().catch(() => {});
  }
}

/** A sound track that starts late keeps that wait as silence, so words are timed against the video. */
const KEEP_TIMELINE = ["-af", "aresample=async=1:first_pts=0"];

/**
 * Extracts 16 kHz mono MP3 audio via ffmpeg.wasm when WebCodecs and Web Audio both fail.
 * Lazy-loads the WASM core only on demand.
 */
export async function extractAudioWithFfmpeg(
  file: File,
): Promise<LocalAudioResult> {
  try {
    return await runExclusive(async (ffmpeg) => {
      const id = ++jobCounter;
      const inputName = `audio-in-${id}${extensionOf(file.name)}`;
      const mp3Name = `audio-out-${id}.mp3`;
      const wavName = `audio-out-${id}.wav`;
      const logs: string[] = [];
      const onLog = ({ message }: { message: string }) => {
        logs.push(message);
      };
      ffmpeg.on("log", onLog);
      try {
        await ffmpeg.writeFile(
          inputName,
          new Uint8Array(await file.arrayBuffer()),
        );

        const mp3Exit = await ffmpeg.exec([
          "-i",
          inputName,
          "-vn",
          ...KEEP_TIMELINE,
          "-ac",
          "1",
          "-ar",
          "16000",
          "-b:a",
          "32k",
          "-c:a",
          "libmp3lame",
          "-f",
          "mp3",
          mp3Name,
        ]);
        if (mp3Exit === 0) {
          const duration = parseFfmpegDurationSeconds(logs);
          if (duration !== null && duration >= MAX_AUDIO_SECONDS) {
            return { ok: false, reason: "tooLong" };
          }
          const mp3Bytes = toArrayBufferBytes(await ffmpeg.readFile(mp3Name));
          if (mp3Bytes) {
            return {
              ok: true,
              audio: mp3Bytes.buffer,
              fingerprint: await fingerprintVideo(file),
              audioStartMs: 0,
            };
          }
        }

        const wavExit = await ffmpeg.exec([
          "-i",
          inputName,
          "-vn",
          ...KEEP_TIMELINE,
          "-ac",
          "1",
          "-ar",
          "16000",
          "-c:a",
          "pcm_s16le",
          "-f",
          "wav",
          wavName,
        ]);
        if (wavExit === 0) {
          const wavBytes = toArrayBufferBytes(await ffmpeg.readFile(wavName));
          if (wavBytes) {
            const encoded = await encodeWavToMp3(wavBytes);
            if (encoded?.tooLong) return { ok: false, reason: "tooLong" };
            if (encoded) {
              return {
                ok: true,
                audio: encoded.audio,
                fingerprint: await fingerprintVideo(file),
                audioStartMs: 0,
              };
            }
          }
        }

        const logText = logs.join("\n");
        if (/does not contain any stream|matches no streams/i.test(logText)) {
          return { ok: false, reason: "noAudio" };
        }
        return { ok: false, reason: "encoding" };
      } finally {
        ffmpeg.off("log", onLog);
        await ffmpeg.deleteFile(inputName).catch(() => {});
        await ffmpeg.deleteFile(mp3Name).catch(() => {});
        await ffmpeg.deleteFile(wavName).catch(() => {});
      }
    });
  } catch {
    return { ok: false, reason: "encoding" };
  }
}

/**
 * Remuxes (fast path) or transcodes an unsupported video file into browser-playable MP4 (H.264 + AAC).
 * Validates each output with `canPlay` so stream-copied H.264 finishes in sub-second time when possible.
 */
export async function transcodeVideoWithFfmpeg(
  file: File,
  canPlay: (candidate: File) => Promise<ProbedVideo>,
): Promise<{ file: File; probed: ProbedVideo }> {
  return runExclusive(async (ffmpeg) => {
    const id = ++jobCounter;
    const inputName = `video-in-${id}${extensionOf(file.name)}`;
    const remuxName = `video-remux-${id}.mp4`;
    const transcodeName = `video-out-${id}.mp4`;
    try {
      await ffmpeg.writeFile(
        inputName,
        new Uint8Array(await file.arrayBuffer()),
      );

      const remuxExit = await ffmpeg.exec([
        "-i",
        inputName,
        "-map",
        "0:v:0",
        "-map",
        "0:a:0?",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        remuxName,
      ]);
      if (remuxExit === 0) {
        const remuxBytes = toArrayBufferBytes(await ffmpeg.readFile(remuxName));
        if (remuxBytes) {
          const remuxFile = new File([remuxBytes], mp4FileName(file.name), {
            type: "video/mp4",
            lastModified: file.lastModified,
          });
          try {
            const probed = await canPlay(remuxFile);
            return { file: remuxFile, probed };
          } catch {
            // Video codec inside the remuxed MP4 still needs transcoding (e.g. HEVC / MPEG4).
          }
        }
      }

      const transcodeExit = await ffmpeg.exec([
        "-i",
        inputName,
        "-map",
        "0:v:0",
        "-map",
        "0:a:0?",
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-crf",
        "23",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        transcodeName,
      ]);
      if (transcodeExit !== 0) {
        throw new Error(`ffmpeg video transcode exited with ${transcodeExit}`);
      }
      const outBytes = toArrayBufferBytes(await ffmpeg.readFile(transcodeName));
      if (!outBytes) {
        throw new Error("ffmpeg produced an empty video file");
      }
      const outFile = new File([outBytes], mp4FileName(file.name), {
        type: "video/mp4",
        lastModified: file.lastModified,
      });
      const probed = await canPlay(outFile);
      return { file: outFile, probed };
    } finally {
      await ffmpeg.deleteFile(inputName).catch(() => {});
      await ffmpeg.deleteFile(remuxName).catch(() => {});
      await ffmpeg.deleteFile(transcodeName).catch(() => {});
    }
  });
}
