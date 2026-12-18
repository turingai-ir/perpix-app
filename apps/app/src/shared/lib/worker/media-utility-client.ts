import { transfer } from "comlink";
import { createWorkerPort, type WorkerPort } from "./create-worker-port";
import type { MediaUtilityWorkerApi } from "./media-utility.worker";

const CHUNK_BYTES = 4 * 1024 * 1024;
const IDLE_TERMINATE_MS = 30_000;

let port: WorkerPort<MediaUtilityWorkerApi> | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
let activeJobs = 0;

function clearIdleTimer() {
  if (idleTimer !== null) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
}

function scheduleIdleDispose() {
  clearIdleTimer();
  idleTimer = setTimeout(() => {
    if (activeJobs === 0 && port) {
      port.dispose();
      port = null;
    }
  }, IDLE_TERMINATE_MS);
}

function getPort(): WorkerPort<MediaUtilityWorkerApi> | null {
  if (typeof Worker === "undefined") return null;
  clearIdleTimer();
  if (!port) {
    const worker = new Worker(
      new URL("./media-utility.worker.ts", import.meta.url),
      { type: "module" },
    );
    port = createWorkerPort<MediaUtilityWorkerApi>(worker);
  }
  return port;
}

async function runInWorker<T>(
  task: (workerPort: WorkerPort<MediaUtilityWorkerApi>) => Promise<T>,
  fallback: () => Promise<T>,
): Promise<T> {
  const workerPort = getPort();
  if (!workerPort) return fallback();
  activeJobs += 1;
  try {
    return await task(workerPort);
  } finally {
    activeJobs -= 1;
    if (activeJobs === 0) scheduleIdleDispose();
  }
}

async function fallbackFingerprintBlob(file: Blob): Promise<string> {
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

async function fallbackConvertImage(
  blob: Blob,
  outputType: string,
): Promise<Blob> {
  const image = await createImageBitmap(blob);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable");
    context.drawImage(image, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (converted) =>
          converted
            ? resolve(converted)
            : reject(new Error("Image conversion failed")),
        outputType,
      );
    });
  } finally {
    image.close();
  }
}

/** Computes a chunked SHA-256 fingerprint off the main thread when Workers are available. */
export function computeBlobFingerprint(file: Blob): Promise<string> {
  return runInWorker(
    (workerPort) => workerPort.api.fingerprintBlob(file),
    () => fallbackFingerprintBlob(file),
  );
}

/** Converts an image Blob using OffscreenCanvas inside a Worker when supported. */
export function convertImageInWorker(
  blob: Blob,
  outputType: string,
): Promise<Blob> {
  const canUseOffscreen = typeof OffscreenCanvas !== "undefined";
  if (!canUseOffscreen) return fallbackConvertImage(blob, outputType);
  return runInWorker(
    (workerPort) => workerPort.api.convertImage(blob, outputType),
    () => fallbackConvertImage(blob, outputType),
  );
}

/** Encodes WAV bytes to 16kHz mono MP3 inside the shared media worker (lazy-loads mediabunny). */
export function encodeWavToMp3InWorker(
  wavBytes: Uint8Array<ArrayBuffer>,
): Promise<{ audio: ArrayBuffer; tooLong: boolean } | null> {
  const copy = wavBytes.slice().buffer;
  return runInWorker(
    (workerPort) => workerPort.api.encodeWavToMp3(transfer(copy, [copy])),
    async () => null,
  );
}
