const claimedErrors = new WeakSet<object>();

/**
 * Says that the caller explains this API error itself, so the app-wide handler of `API_ERROR_EVENT` stays quiet.
 * Call it synchronously in the `catch` of the request.
 */
export function claimApiError(error: object): void {
  claimedErrors.add(error);
}

/**
 * The event fires before the request's own `catch` runs, so this waits one task to let the caller claim the error.
 */
export async function isApiErrorClaimed(error: object): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve));
  return claimedErrors.has(error);
}
