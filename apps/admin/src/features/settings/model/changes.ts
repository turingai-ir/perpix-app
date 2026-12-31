import type { SettingsField } from "../services/settings-api";

const numericKinds: readonly SettingsField["kind"][] = [
  "money",
  "percent",
  "number",
];

export const isNumeric = (field: SettingsField) =>
  numericKinds.includes(field.kind);

export type Draft = Record<string, string>;

const persianDigits = /[۰-۹٠-٩]/g;

export function latinDigits(value: string) {
  return value.replace(persianDigits, (digit) =>
    String(digit.charCodeAt(0) % 16),
  );
}

/** What to send: only what the admin changed. A secret left empty keeps the stored one. */
export function changedValues(
  fields: readonly SettingsField[],
  draft: Draft,
): Draft {
  const changes: Draft = {};
  for (const field of fields) {
    const typed = draft[field.name];
    if (typed === undefined) continue;
    const value = isNumeric(field) ? latinDigits(typed.trim()) : typed.trim();
    if (field.is_secret ? value !== "" : value !== field.value)
      changes[field.name] = value;
  }
  return changes;
}

export function toPhone(value: string) {
  const digits = latinDigits(value.trim());
  return digits.startsWith("09") ? `+98${digits.slice(1)}` : digits;
}
