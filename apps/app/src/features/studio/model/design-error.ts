import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import { HttpStatus } from "@/shared/utils";

/**
 * The message key for a failed design request, or null when the app has already told the user. The root error
 * handler announces network failures, a plan without the studio (the pricing sheet) and 400, 403, 422, 429, 503
 * and 5xx answers, so a second message here would only repeat it. A design that is already gone (404) is the one
 * case it does not cover.
 */
export const designErrorKey = (error: unknown): string | null =>
  isMissing(error) ? "features.studio.errors.missing" : null;

export const isMissing = (error: unknown): boolean =>
  error instanceof FetchHttpError &&
  error.response.status === HttpStatus.NOT_FOUND;
