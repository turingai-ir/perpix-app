import type { components } from "@/services/api/api";

export type PlanSettings = components["schemas"]["PlanSettings"];

/** The two scopes that let a user into the studio; a plan needs both. */
export const STUDIO_SCOPES: readonly string[] = ["studio:read", "studio:write"];

export const parseScopes = (text: string): string[] =>
  text
    .split(",")
    .map((scope) => scope.trim())
    .filter(Boolean);

export const hasStudioScopes = (scopes: readonly string[]): boolean =>
  STUDIO_SCOPES.every((scope) => scopes.includes(scope));

/** The scopes with both studio scopes added or removed; every other scope is kept as it was. */
export const withStudioScopes = (
  scopes: readonly string[],
  enabled: boolean,
): string[] =>
  enabled
    ? [...scopes, ...STUDIO_SCOPES.filter((scope) => !scopes.includes(scope))]
    : scopes.filter((scope) => !STUDIO_SCOPES.includes(scope));

/**
 * What a limit field holds: undefined when it is empty (the backend then applies its own default), the number when
 * it is a whole number written in digits, null when it is neither. Only the shape is checked here: how small or
 * large the number may be is the backend's rule, which answers a number outside it with a message the panel shows.
 */
export const parseLimitField = (text: string): number | null | undefined => {
  const trimmed = text.trim();
  if (trimmed === "") return undefined;
  return /^\d+$/.test(trimmed) ? Number(trimmed) : null;
};

/** A length limit is typed in minutes in the panel; the backend counts seconds. */
const SECONDS_PER_MINUTE = 60;

/**
 * The settings sent to the backend, which replaces the whole object. The plan's own settings are carried over and
 * only the studio ones are replaced, so a section this form does not know yet is never erased by saving it. A
 * preset limit left empty is not sent, so the backend gives it its default. The subtitle limits are different:
 * 0 is how the backend is told "no limit", and one left empty is sent as 0. The backend's schema marks every
 * field as present, so the type is told it is complete.
 */
export const toPlanSettings = (
  existing: PlanSettings | undefined,
  studio: {
    captionPresetLimit?: number;
    transcriptDailyLimit?: number;
    transcriptMaxMinutes?: number;
    transcriptDailyMinutes?: number;
    transcriptMonthlyMinutes?: number;
    exportMaxMinutes?: number;
    exportDailyLimit?: number;
  },
): PlanSettings =>
  ({
    ...existing,
    studio: {
      caption_preset_limit: studio.captionPresetLimit,
      transcript_daily_limit: studio.transcriptDailyLimit ?? 0,
      transcript_max_duration_seconds:
        (studio.transcriptMaxMinutes ?? 0) * SECONDS_PER_MINUTE,
      transcript_daily_minutes_limit: studio.transcriptDailyMinutes ?? 0,
      transcript_monthly_minutes_limit: studio.transcriptMonthlyMinutes ?? 0,
      // Left empty these are not sent: the app then keeps its own free and paid defaults. 0 is "no limit".
      export_max_duration_seconds:
        studio.exportMaxMinutes === undefined
          ? undefined
          : studio.exportMaxMinutes * SECONDS_PER_MINUTE,
      export_daily_limit: studio.exportDailyLimit,
    },
  }) as PlanSettings;

/** The model names with `name` added, or removed when already there. */
export function toggleModelName(
  names: readonly string[],
  name: string,
): string[] {
  return names.includes(name)
    ? names.filter((current) => current !== name)
    : [...names, name];
}

/** The comma-separated model names of the free-tier field, without blanks. */
export function parseModelNames(value: string): string[] {
  return value
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}
