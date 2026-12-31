import { expose, transfer } from "comlink";

const CHUNK_BYTES = 4 * 1024 * 1024;
const MAX_AUDIO_SECONDS = 30 * 60;

async function fingerprintBlob(file: Blob): Promise<string> {
  const digests = new Uint8Array(Math.ceil(file.size / CHUNK_BYTES) * 32);
  for (let offset = 0; offset < file.size; offset += CHUNK_BYTES) {
    const bytes = await file.slice(offset, offset + CHUNK_BYTES).arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    digests.set(new Uint8Array(digest), (offset / CHUNK_BYTES) * 32);
  }
  const digest = await crypto.subtle.digest("SHA-256", digests);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

async function convertImage(blob: Blob, outputType: string): Promise<Blob> {
  const image = await createImageBitmap(blob);
  try {
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("OffscreenCanvas 2D context is unavailable");
    context.drawImage(image, 0, 0);
    return await canvas.convertToBlob({ type: outputType });
  } finally {
    image.close();
  }
}

async function encodeWavToMp3(
  wavBytes: ArrayBuffer,
): Promise<{ audio: ArrayBuffer; tooLong: boolean } | null> {
  const [
    {
      ALL_FORMATS,
      BlobSource,
      BufferTarget,
      Conversion,
      Input,
      Mp3OutputFormat,
      Output,
    },
    { registerMp3Encoder },
  ] = await Promise.all([
    import("mediabunny"),
    import("@mediabunny/mp3-encoder"),
  ]);

  const input = new Input({
    source: new BlobSource(new Blob([wavBytes], { type: "audio/wav" })),
    formats: ALL_FORMATS,
  });
  try {
    const [track] = await input.getAudioTracks();
    if (!track) return null;
    const start = Math.max(0, await track.getFirstTimestamp());
    const end = await track.computeDuration();
    if (end - start >= MAX_AUDIO_SECONDS) {
      return { audio: new ArrayBuffer(0), tooLong: true };
    }
    registerMp3Encoder();
    const target = new BufferTarget();
    const conversion = await Conversion.init({
      input,
      output: new Output({ format: new Mp3OutputFormat(), target }),
      video: { discard: true },
      audio: (candidate) =>
        candidate.id === track.id
          ? {
              codec: "mp3",
              numberOfChannels: 1,
              sampleRate: 16_000,
              bitrate: 32_000,
              forceTranscode: true,
            }
          : { discard: true },
    });
    if (!conversion.isValid) return null;
    await conversion.execute();
    if (!target.buffer?.byteLength) return null;
    return transfer({ audio: target.buffer, tooLong: false }, [target.buffer]);
  } catch {
    return null;
  } finally {
    input.dispose();
  }
}

export interface MediaUtilityWorkerApi {
  fingerprintBlob: typeof fingerprintBlob;
  convertImage: typeof convertImage;
  encodeWavToMp3: typeof encodeWavToMp3;
}

const api: MediaUtilityWorkerApi = {
  fingerprintBlob,
  convertImage,
  encodeWavToMp3,
};

expose(api);
