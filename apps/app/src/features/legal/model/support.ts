const DEFAULT_SUPPORT_EMAIL = "app.perpixai@gmail.com";

export const SUPPORT_EMAIL =
  import.meta.env.VITE_APP_SUPPORT_EMAIL?.trim() || DEFAULT_SUPPORT_EMAIL;

export const supportMailto = (subject?: string) =>
  `mailto:${SUPPORT_EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
