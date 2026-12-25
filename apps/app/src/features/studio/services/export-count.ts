const KEY = "studio:exports";

/** The day as the user's own clock has it. */
const today = () => new Date().toLocaleDateString("en-CA");

/** How many videos this device made today. */
export function exportsToday(): number {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null") as {
      day?: unknown;
      count?: unknown;
    } | null;
    return kept?.day === today() && typeof kept.count === "number"
      ? kept.count
      : 0;
  } catch {
    return 0;
  }
}

export function countExport(): void {
  try {
    const count = exportsToday() + 1;
    localStorage.setItem(KEY, JSON.stringify({ day: today(), count }));
  } catch {
    // Without storage nothing is counted.
  }
}
