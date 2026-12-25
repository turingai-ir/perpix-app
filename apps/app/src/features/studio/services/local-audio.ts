import { fingerprintVideo as fingerprintMedia } from "./fingerprint-video";
import { soundFromPhone } from "./convert-video";
import {
  AudioBufferSource,
  BufferTarget,
  Mp3OutputFormat,
  Output,
} from "mediabunny";
import { registerMp3Encoder } from "@mediabunny/mp3-encoder";
import { computeBlobFingerprint as fingerprintVideo } from "@/shared/lib/worker/media-utility-client";
import { toBlob, type MediaFile } from "../storage/media-file";

export type LocalAudioResult =
  | { ok: true; audio: ArrayBuffer; fingerprint: string; audioStartMs: number }
  | { ok: false; reason: "noAudio" | "tooLong" | "encoding" };

function extractInWorker(file: MediaFile): Promise<LocalAudioResult> {
  const worker = new Worker(
    new URL("./local-audio.worker.ts", import.meta.url),
    { type: "module" },
  );
  return new Promise((resolve) => {
    const finish = (result: LocalAudioResult) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = window.setTimeout(
      () => finish({ ok: false, reason: "encoding" }),
      180_000,
    );
    worker.onmessage = (event: MessageEvent<LocalAudioResult>) =>
      finish(event.data);
    worker.onerror = () => finish({ ok: false, reason: "encoding" });
    worker.postMessage(file);
  });
}

/** Main-thread Web Audio fallback when WebCodecs worker conversion fails on a codec/container. */
async function fallbackDecodeAudio(file: File): Promise<LocalAudioResult> {
  if (typeof AudioContext === "undefined") {
    return { ok: false, reason: "encoding" };
  }
  const context = new AudioContext({ sampleRate: 16_000 });
  try {
    const decoded = await context.decodeAudioData(await file.arrayBuffer());
    if (decoded.duration >= 30 * 60) return { ok: false, reason: "tooLong" };
    registerMp3Encoder();
    const target = new BufferTarget();
    const output = new Output({ format: new Mp3OutputFormat(), target });
    const source = new AudioBufferSource({ codec: "mp3", bitrate: 32_000 });
    output.addAudioTrack(source);
    await output.start();
    await source.add(decoded);
    source.close();
    await output.finalize();
    if (!target.buffer?.byteLength) return { ok: false, reason: "encoding" };
    return {
      ok: true,
      audio: target.buffer,
      fingerprint: await fingerprintVideo(file),
      audioStartMs: 0,
    };
  } catch {
    return { ok: false, reason: "encoding" };
  } finally {
    await context.close().catch(() => {});
  }
}

/** The sound of a video as a small audio file; `name` is the video's own, whose ending ffmpeg goes by. */
export async function extractLocalAudio(
  media: MediaFile,
  name: string,
): Promise<LocalAudioResult> {
  const result = await extractInWorker(media);
  if (result.ok || result.reason !== "encoding") return result;
  const sound = await soundFromPhone(media);
  if (sound) {
    const converted = await extractInWorker(sound);
    // The same video is known by the bytes of the video, not of its converted sound.
    if (converted.ok) {
      return { ...converted, fingerprint: await fingerprintMedia(media) };
    }
  }
  const blob = await toBlob(media);
  const file = new File([blob], name, { type: blob.type });
  const decoded = await fallbackDecodeAudio(file);
  if (decoded.ok || decoded.reason !== "encoding") return decoded;
  const { extractAudioWithFfmpeg } = await import("./ffmpeg-fallback");
  return extractAudioWithFfmpeg(file);
}
