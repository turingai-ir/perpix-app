const DISMISSED_KEY = "perpix:generation-nudge-dismissed";
const SHOWN_KEY = "generation-nudge-shown";
const REST_MS = 7 * 24 * 60 * 60 * 1000;

/** Whether the user closed the plan suggestion within the last week. */
export function isNudgeResting(now = Date.now()): boolean {
  try {
    const dismissedAt = Number(localStorage.getItem(DISMISSED_KEY) ?? 0);
    return dismissedAt > 0 && now - dismissedAt < REST_MS;
  } catch {
    return false;
  }
}

export function restNudge(now = Date.now()): void {
  try {
    localStorage.setItem(DISMISSED_KEY, String(now));
  } catch {
    // Then it stays closed only until the page is left.
  }
}

/** Takes this session's one suggestion after a result; `false` when it was already used or the user is resting it. */
export function claimResultNudge(): boolean {
  if (isNudgeResting()) return false;
  try {
    if (sessionStorage.getItem(SHOWN_KEY)) return false;
    sessionStorage.setItem(SHOWN_KEY, "1");
    return true;
  } catch {
    return false;
  }
}
