import { HttpStatus } from "@/shared/utils";
import {
  FetchHttpError,
  FetchNetworkError,
} from "@/shared/utils/custom-fetch/fetch-errors";

/** The inline message for a failed create; none when offline (a toast already says so). */
export function createKeyErrorKey(error: unknown) {
  if (error instanceof FetchNetworkError || !navigator.onLine) return null;
  const status =
    error instanceof FetchHttpError ? error.response.status : undefined;
  if (status === HttpStatus.CONFLICT)
    return "pages.profile.apiKeys.createFailedCap";
  if (status === HttpStatus.UPGRADE_REQUIRED)
    return "pages.profile.apiKeys.createFailedPlan";
  return "pages.profile.apiKeys.createFailed";
}
