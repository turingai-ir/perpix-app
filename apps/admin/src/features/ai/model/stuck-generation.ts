import type { GenerationStatusEnum } from "./types";

// Typed, so that a renamed status does not go unnoticed.
const UNFINISHED: ReadonlySet<GenerationStatusEnum> = new Set([
  "PENDING",
  "SUBMITTING",
  "WAITING_RESULT",
  "PROCESSING_OUTPUT",
]);
const STUCK_AFTER_MS = 60 * 60 * 1000;

/**
 * Whether an admin may be offered to fail a generation that is not in review.
 * The server decides: it also refuses while a worker holds the generation.
 */
export const isStuckGeneration = (
  generation: { status: GenerationStatusEnum; created_at: string },
  now = new Date(),
) =>
  UNFINISHED.has(generation.status) &&
  now.getTime() - Date.parse(generation.created_at) > STUCK_AFTER_MS;
