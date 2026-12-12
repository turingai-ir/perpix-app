import type { components } from "@/services/api/api";
import type { CaptionPresetItem } from "../hooks/use-caption-presets";

/** `config` is null for a preset stored in a look the backend can no longer read: it can only be deleted. */
export type CaptionPreset = Omit<CaptionPresetItem, "config"> & {
  config: CaptionPresetItem["config"] | null;
};
export type SaveCaptionPresetBody =
  components["schemas"]["SaveAdminCaptionPresetRequest"];

/** The backend refuses more; the form stops it first. */
export const MAX_PRESET_NAME_LENGTH = 64;
export const MAX_PRESET_CONFIG_BYTES = 64 * 1024;
export const MAX_SORT_ORDER = 10_000;

/** What a save sends: the backend's own template type, which it checks field by field. */
export type PresetConfig = SaveCaptionPresetBody["config"];

/** A stored preset's look, ready to be sent back (the response type is read-only, the request type is not). */
export const editableConfig = (
  config: CaptionPresetItem["config"],
): PresetConfig => structuredClone(config) as PresetConfig;

export type ConfigParse =
  | { ok: true; value: PresetConfig; bytes: number }
  | {
      ok: false;
      reason: "invalid_json" | "not_object" | "too_large";
      bytes: number;
    };

const sizeInBytes = (value: unknown) =>
  new TextEncoder().encode(JSON.stringify(value)).length;

/**
 * The editor builds a complete look, but the form still takes what is typed; here only "an object that fits"
 * is checked. The backend checks every field and refuses a template that is not valid, so the cast below
 * is where the editor's own type meets the backend's.
 */
export const parseConfigText = (text: string): ConfigParse => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: "invalid_json", bytes: 0 };
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return { ok: false, reason: "not_object", bytes: 0 };
  }
  const bytes = sizeInBytes(parsed);
  if (bytes > MAX_PRESET_CONFIG_BYTES) {
    return { ok: false, reason: "too_large", bytes };
  }
  return { ok: true, value: parsed as PresetConfig, bytes };
};

const wholeNumber = (text: string): number | null =>
  /^\d+$/.test(text.trim()) ? Number(text) : null;

/** A whole number from 0 to the maximum, or null when the text is not one. */
export const parseSortOrder = (text: string): number | null => {
  const value = wholeNumber(text);
  return value !== null && value <= MAX_SORT_ORDER ? value : null;
};
