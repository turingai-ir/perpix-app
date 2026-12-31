import { createTranslator, type TFunction } from "./translator";

/** The parts of a compiled Paraglide `runtime.js` the wrapper relies on. */
export type ParaglideRuntime<Locale extends string = string> = {
  baseLocale: Locale;
  locales: readonly Locale[];
  getLocale: () => Locale;
  setLocale: (
    locale: Locale,
    options?: { reload?: boolean },
  ) => void | Promise<void>;
  getTextDirection: (locale?: string) => "ltr" | "rtl";
};

export type I18n<
  M extends object,
  Locale extends string,
> = ParaglideRuntime<Locale> & {
  /** Typed message functions: `m["common.save"]()`. */
  m: M;
  /** Key-based translate: `t("common.save")`. */
  t: TFunction;
  /** Same shape in every app and in Storybook. */
  useTranslate: () => {
    t: TFunction;
    m: M;
    locale: Locale;
    dir: "ltr" | "rtl";
  };
};

/**
 * Binds one consumer's compiled messages and runtime into a single API.
 * Each app calls this once with its own `paraglide/` output.
 */
export const createI18n = <M extends object, Locale extends string>(
  m: M,
  runtime: ParaglideRuntime<Locale>,
): I18n<M, Locale> => {
  const t = createTranslator(m);
  const { baseLocale, locales, getLocale, setLocale, getTextDirection } =
    runtime;

  return {
    m,
    t,
    baseLocale,
    locales,
    getLocale,
    setLocale,
    getTextDirection,
    useTranslate: () => {
      const locale = getLocale();
      return { t, m, locale, dir: getTextDirection(locale) };
    },
  };
};
