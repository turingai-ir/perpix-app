import { createWorkerPort } from "@/shared/lib/worker";
import { planExport } from "../model/export-plan";
import {
  EXPORT_QUALITIES,
  QUALITY_MAX_SIDE,
  type ExportQuality,
} from "../model/export-quality";
import type { EncodingSpeeds } from "../model/export-capability";
import type { ExportApi } from "../workers/export-api";

const known = new Map<string, Promise<EncodingSpeeds>>();

/**
 * What this device can encode of a design of `width` by `height`: how fast it makes the picture of each quality.
 * Measured once for each size, in a worker that is ended when it has answered.
 */
export function probeDevice(
  width: number,
  height: number,
): Promise<EncodingSpeeds> {
  const key = `${width}x${height}`;
  const cached = known.get(key);
  if (cached) return cached;
  const port = createWorkerPort<ExportApi>(
    new Worker(new URL("../workers/export.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  const sizes = EXPORT_QUALITIES.map((quality) => {
    const { width: w, height: h } = planExport(
      { width, height, duration: 1 },
      undefined,
      QUALITY_MAX_SIDE[quality],
    );
    return { width: w, height: h };
  });
  const measured = port.api
    .probe(sizes)
    .then(
      (speeds) =>
        Object.fromEntries(
          EXPORT_QUALITIES.map((quality, index) => [
            quality,
            speeds[index] ?? 0,
          ]),
        ) as Record<ExportQuality, number>,
    )
    .finally(() => port.dispose());
  // A failed probe is not kept, so the next try measures again.
  measured.catch(() => known.delete(key));
  known.set(key, measured);
  return measured;
}

/** How much room this device has for a file, in bytes; unknown where the browser does not say. */
export async function freeStorage(): Promise<number> {
  try {
    const { quota, usage } = await navigator.storage.estimate();
    if (quota !== undefined && usage !== undefined) return quota - usage;
  } catch {
    // Not told: the export is tried.
  }
  return Infinity;
}
