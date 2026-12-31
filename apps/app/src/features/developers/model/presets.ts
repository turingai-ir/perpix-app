export const KEY_EXPIRY_OPTIONS = [7, 30, 90, 365] as const;
export type KeyExpiryDays = (typeof KEY_EXPIRY_OPTIONS)[number];

export const DEFAULT_KEY_EXPIRY_DAYS: KeyExpiryDays = 365;
export const MAX_ACTIVE_API_KEYS = 20;
