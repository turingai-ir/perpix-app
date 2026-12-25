import { callback, createWorkerPort } from "@/shared/lib/worker";
import type { Span } from "../model/skips";
import type { MediaFile } from "../storage/media-file";
import { mediaKey } from "../storage/media-store";
import type { SpeechApi } from "../workers/speech-api";
import { createAudioFeedHost } from "./audio-feed-host";
import { ledger } from "./resource-ledger";

/** What this visit has heard, by design and media id: a video's speech does not change. */
const heard = new Map<string, Span[]>();

/**
 * Where someone speaks in a video, found on this device; null when its sound cannot be read here. `signal` stops it,
 * and it then rejects.
 */
export async function findSpeech(
  designId: string,
  mediaId: string,
  file: MediaFile,
  onProgress: (percent: number) => void,
  signal: AbortSignal,
): Promise<Span[] | null> {
  const key = mediaKey(designId, mediaId);
  const known = heard.get(key);
  if (known) return known;
  signal.throwIfAborted();
  const port = createWorkerPort<SpeechApi>(
    new Worker(new URL("../workers/speech.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  const release = ledger.open("worker");
  const host = createAudioFeedHost({ [mediaId]: file });
  try {
    const stopped = new Promise<never>((_, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), {
        once: true,
      });
    });
    const spans = await Promise.race([
      port.api.find(file, mediaId, callback(onProgress), callback(host)),
      stopped,
    ]);
    if (spans) heard.set(key, spans);
    return spans;
  } finally {
    // Ending the worker is what stops a search that is still running.
    host.dispose();
    port.dispose();
    release();
  }
}
