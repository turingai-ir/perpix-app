import { daysFromToday } from "@/shared/lib/date";

/** How many days before its end a design warns the user. */
const WARN_DAYS = 5;

/** Days until the design is removed (0: today) when that is near, else null. */
export function daysToEnd(
  expireAt: string | undefined,
  now = new Date(),
): number | null {
  if (!expireAt) return null;
  const days = Math.max(0, daysFromToday(expireAt, now));
  return days <= WARN_DAYS ? days : null;
}

/** The key that says how soon, and the number it needs. */
export const endText = (days: number) => {
  if (days === 0) return { key: "features.studio.list.endsToday" };
  if (days === 1) return { key: "features.studio.list.endsTomorrow" };
  return {
    key: "features.studio.list.endsIn",
    params: { days: days.toLocaleString("fa-IR") },
  };
};
