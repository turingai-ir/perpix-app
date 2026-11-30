import { APP_I18_KEYS, i18n } from "@/services/i18";

/**
 * Key-based translations over this app's compiled Paraglide messages.
 * New code can use `i18n.m["a.b"]()` for typed, tree-shaken messages.
 */
export const useAppTranslate = (
  _ns?: (typeof APP_I18_KEYS.RESOURCES)[keyof typeof APP_I18_KEYS.RESOURCES],
) => {
  const { t, locale } = i18n.useTranslate();
  return { t, i18n: { language: locale } };
};
