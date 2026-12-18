import { expose } from "comlink";

const CHUNK_BYTES = 4 * 1024 * 1024;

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

export interface MediaUtilityWorkerApi {
  fingerprintBlob: typeof fingerprintBlob;
  convertImage: typeof convertImage;
}

const api: MediaUtilityWorkerApi = {
  fingerprintBlob,
  convertImage,
};

expose(api);
