const RETURN_TO_PREFIX = "payment-return:";

function isSafeInternalPath(path: string): boolean {
  return (
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.startsWith("/payment/") &&
    !path.startsWith("/auth/")
  );
}

export function savePaymentReturnTo(executionUuid: string, path: string): void {
  if (!isSafeInternalPath(path)) return;
  try {
    sessionStorage.setItem(`${RETURN_TO_PREFIX}${executionUuid}`, path);
  } catch {
    // Storage may be unavailable in restricted WebViews.
  }
}

export function readPaymentReturnTo(executionUuid?: string): string | null {
  if (!executionUuid) return null;
  try {
    const value = sessionStorage.getItem(`${RETURN_TO_PREFIX}${executionUuid}`);
    return value && isSafeInternalPath(value) ? value : null;
  } catch {
    return null;
  }
}

export function movePaymentReturnTo(
  previousUuid: string | undefined,
  nextUuid: string,
): void {
  const path = readPaymentReturnTo(previousUuid);
  if (!path) return;
  savePaymentReturnTo(nextUuid, path);
  if (previousUuid && previousUuid !== nextUuid) {
    try {
      sessionStorage.removeItem(`${RETURN_TO_PREFIX}${previousUuid}`);
    } catch {
      // Ignore storage errors.
    }
  }
}

export function clearPaymentSession(): void {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (
        key.startsWith("payment-intent:") ||
        key.startsWith("payment-retry:") ||
        key.startsWith(RETURN_TO_PREFIX)
      ) {
        sessionStorage.removeItem(key);
      }
    }
  } catch {
    // Storage may be blocked (private mode, restrictive policies); there is nothing to clear then.
  }
}
