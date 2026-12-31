/** What of a schedule the form needs, named as the API names it. */
export interface ScheduleTimes {
  by_clock: boolean;
  enabled: boolean;
  every_seconds: number;
  at_seconds: number;
  shortest_seconds: number;
}

export const UNITS = { second: 1, minute: 60, hour: 3600, day: 86_400 };

export type Unit = keyof typeof UNITS;

/** The form as it is typed. Daily work has a time, other work by the clock an offset in minutes. */
export interface ScheduleDraft {
  enabled: boolean;
  amount: string;
  unit: Unit;
  time: string;
  offset: string;
}

const day = UNITS.day;
const longest = 7 * day;
// Iran has no daylight saving time, so its offset from UTC is always this.
const tehranOffset = 3.5 * UNITS.hour;

export function tehranTime(utcSecondsOfDay: number) {
  const local = (utcSecondsOfDay + tehranOffset) % day;
  const hours = Math.floor(local / UNITS.hour);
  const minutes = Math.floor((local % UNITS.hour) / UNITS.minute);
  return [hours, minutes]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function utcSeconds(tehran: string) {
  const [hours, minutes] = tehran.split(":").map(Number);
  const local = hours * UNITS.hour + minutes * UNITS.minute;
  return (local - tehranOffset + day) % day;
}

export function splitSeconds(seconds: number) {
  const unit: Unit =
    (["day", "hour", "minute"] as const).find(
      (each) => seconds % UNITS[each] === 0,
    ) ?? "second";
  return { amount: seconds / UNITS[unit], unit };
}

export function draftOf(schedule: ScheduleTimes): ScheduleDraft {
  const { amount, unit } = splitSeconds(schedule.every_seconds);
  return {
    enabled: schedule.enabled,
    amount: String(amount),
    unit,
    time: tehranTime(schedule.at_seconds),
    offset: String(Math.floor(schedule.at_seconds / UNITS.minute)),
  };
}

export type ScheduleError = "period" | "time" | "offset";

/** The body to send, or which field cannot be sent. */
export function planOf(schedule: ScheduleTimes, draft: ScheduleDraft) {
  const every = Number(draft.amount) * UNITS[draft.unit];
  if (
    !Number.isInteger(Number(draft.amount)) ||
    every < schedule.shortest_seconds ||
    every > longest
  ) {
    return { error: "period" as const };
  }
  let at = 0;
  if (schedule.by_clock && every === day) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time)) {
      return { error: "time" as const };
    }
    at = utcSeconds(draft.time);
  } else if (schedule.by_clock) {
    at = Number(draft.offset) * UNITS.minute;
    if (!/^\d+$/.test(draft.offset) || at >= every) {
      return { error: "offset" as const };
    }
  }
  return {
    plan: { enabled: draft.enabled, every_seconds: every, at_seconds: at },
  };
}
