import type { CameraMoveId } from "./camera-moves";
import type { StudioMedia } from "./templates";

/** A request that waits for a top-up. The payment gateway takes the user out of the app, so it outlives the page. */
export interface PendingGeneration {
  config: Record<string, unknown>;
  modelUuid: string;
  camera?: CameraMoveId;
}

const MAX_AGE_MS = 60 * 60 * 1000;
const KEY_PREFIX = "pending-generation:";
const keyOf = (media: StudioMedia) => `${KEY_PREFIX}${media}`;

export function savePendingGeneration(
  media: StudioMedia,
  request: PendingGeneration,
  /** The conversation it belongs to; it comes back only there. */
  path: string,
): void {
  try {
    sessionStorage.setItem(
      keyOf(media),
      JSON.stringify({ ...request, path, savedAt: Date.now() }),
    );
  } catch {
    // Storage may be blocked or full; the prompt draft is still kept.
  }
}

export function readPendingGeneration(
  media: StudioMedia,
  path: string,
): PendingGeneration | undefined {
  try {
    const value: unknown = JSON.parse(
      sessionStorage.getItem(keyOf(media)) ?? "null",
    );
    if (typeof value !== "object" || value === null) return undefined;
    const { camera, config, modelUuid, savedAt, ...rest } = value as Partial<
      PendingGeneration & { path: string; savedAt: number }
    >;
    if (
      typeof config !== "object" ||
      config === null ||
      typeof modelUuid !== "string" ||
      typeof savedAt !== "number" ||
      rest.path !== path ||
      Date.now() - savedAt > MAX_AGE_MS
    ) {
      return undefined;
    }
    return { config, modelUuid, camera };
  } catch {
    return undefined;
  }
}

/** Forgets the request of one studio, or of both when the user signs out. */
export function clearPendingGeneration(media?: StudioMedia): void {
  try {
    const keys = media ? [keyOf(media)] : [keyOf("IMAGE"), keyOf("VIDEO")];
    for (const key of keys) sessionStorage.removeItem(key);
  } catch {
    // Nothing was stored then.
  }
}
