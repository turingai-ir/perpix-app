import { HttpStatus } from "@/shared/utils";
import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";

interface GenerationApplicationError {
  /** Backend application code (`status_code` in the error body). */
  code?: number;
  detail: unknown;
}

interface CanonicalFieldError {
  loc: string;
}

export async function parseGenerationApplicationError(
  error: unknown,
): Promise<GenerationApplicationError | null> {
  if (!(error instanceof FetchHttpError)) return null;
  const responseBody = await error.parseJson();
  if (!isRecord(responseBody) || !("detail" in responseBody)) return null;
  const code =
    typeof responseBody.status_code === "number"
      ? responseBody.status_code
      : undefined;
  return { code, detail: responseBody.detail };
}

/**
 * Whether the form explains this refusal itself. The app-wide handler keeps the rest: it opens the plans on 426 and
 * announces a failing server, whose message is not written for the user (only a 503's is).
 */
export function isExplainedByForm(error: unknown): error is FetchHttpError {
  if (!(error instanceof FetchHttpError)) return false;
  const { status } = error.response;
  if (status === HttpStatus.UPGRADE_REQUIRED) return false;
  return (
    status < HttpStatus.INTERNAL_SERVER_ERROR ||
    status === HttpStatus.SERVICE_UNAVAILABLE
  );
}

export function getCanonicalErrorPaths(detail: unknown): string[] {
  if (!Array.isArray(detail)) return [];
  return detail.filter(isCanonicalFieldError).map(({ loc }) => loc);
}

function isCanonicalFieldError(value: unknown): value is CanonicalFieldError {
  return isRecord(value) && typeof value.loc === "string";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
