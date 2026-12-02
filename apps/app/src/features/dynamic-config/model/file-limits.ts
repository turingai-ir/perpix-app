import type { JsonSchemaProperty } from "./form-types";

/** The gateway's size and length limits for one file field (its `file_constraints`). */
export type FileLimits = {
  maxBytes?: number;
  minSeconds?: number;
  maxSeconds?: number;
  maxTotalSeconds?: number;
};

export type FileFacts = {
  id: string;
  sizeBytes: number;
  durationSeconds?: number | null;
};

export type FileLimitViolation = {
  id: string;
  key: "tooLarge" | "tooShort" | "tooLong" | "totalTooLong";
  params: Record<string, number>;
};

const BYTES_PER_MB = 1024 * 1024;

export function readFileLimits(
  property?: JsonSchemaProperty,
): FileLimits | null {
  const contract =
    property?.file_constraints ?? property?.items?.file_constraints;
  if (!contract) return null;
  const bounds = contract.metadata_bounds?.duration_seconds;
  const limits: FileLimits = {
    maxBytes: contract.max_bytes,
    minSeconds: bounds?.minimum,
    maxSeconds: bounds?.maximum,
    maxTotalSeconds: contract.max_total_duration_seconds,
  };
  return Object.fromEntries(
    Object.entries(limits).filter(([, value]) => value !== undefined),
  );
}

function ownViolation(
  file: FileFacts,
  limits: FileLimits,
): FileLimitViolation | null {
  const { id, sizeBytes, durationSeconds } = file;
  if (limits.maxBytes !== undefined && sizeBytes > limits.maxBytes) {
    const maxMb = Math.floor(limits.maxBytes / BYTES_PER_MB);
    return { id, key: "tooLarge", params: { maxMb } };
  }
  if (durationSeconds == null) return null;
  if (limits.minSeconds !== undefined && durationSeconds < limits.minSeconds) {
    return { id, key: "tooShort", params: { minSeconds: limits.minSeconds } };
  }
  if (limits.maxSeconds !== undefined && durationSeconds > limits.maxSeconds) {
    return { id, key: "tooLong", params: { maxSeconds: limits.maxSeconds } };
  }
  return null;
}

/**
 * The first file, in selection order, that the gateway would reject; the total is
 * blamed on the file that pushes past it. Unknown facts are left to the gateway.
 */
export function findFileLimitViolation(
  files: readonly FileFacts[],
  limits: FileLimits,
): FileLimitViolation | null {
  let totalSeconds = 0;
  for (const file of files) {
    const violation = ownViolation(file, limits);
    if (violation) return violation;
    totalSeconds += file.durationSeconds ?? 0;
    if (
      limits.maxTotalSeconds !== undefined &&
      totalSeconds > limits.maxTotalSeconds
    ) {
      return {
        id: file.id,
        key: "totalTooLong",
        params: { maxSeconds: limits.maxTotalSeconds },
      };
    }
  }
  return null;
}
