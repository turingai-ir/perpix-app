export interface KeyPreset {
  id: string;
  labelKey: string;
  defaultName: string;
  daily: string;
  monthly: string;
  expiresInDays: number;
}

export const KEY_EXPIRY_OPTIONS = [7, 30, 90, 365] as const;
export type KeyExpiryDays = (typeof KEY_EXPIRY_OPTIONS)[number];

export const DEFAULT_KEY_EXPIRY_DAYS: KeyExpiryDays = 365;
export const MAX_ACTIVE_API_KEYS = 20;

export const KEY_PRESETS: readonly KeyPreset[] = [
  {
    id: "claude-code",
    labelKey: "pages.developers.presets.claudeCode",
    defaultName: "Claude Code",
    daily: "1000",
    monthly: "15000",
    expiresInDays: 90,
  },
  {
    id: "cursor",
    labelKey: "pages.developers.presets.cursor",
    defaultName: "Cursor / Cline",
    daily: "500",
    monthly: "10000",
    expiresInDays: 90,
  },
  {
    id: "ci-test",
    labelKey: "pages.developers.presets.test",
    defaultName: "CI / Test",
    daily: "100",
    monthly: "1000",
    expiresInDays: 30,
  },
];
