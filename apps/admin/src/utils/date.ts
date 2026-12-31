/** The moment `days` days before `end`, as the API takes it. */
export function daysBefore(days: number, end: Date = new Date()): string {
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  return start.toISOString();
}

/** The last `days` days up to now. */
export function lastDays(days: number) {
  const end = new Date();
  return { created_from: daysBefore(days, end), created_to: end.toISOString() };
}
