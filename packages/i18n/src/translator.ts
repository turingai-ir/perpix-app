export type TranslateParams = Record<string, unknown> & {
  /** Returned when the key has no message. */
  defaultValue?: string;
};

export type TFunction = (key: string, params?: TranslateParams) => string;

type MessageFn = (inputs?: never) => string;

/**
 * Key-based lookup over compiled Paraglide messages, for existing `t("a.b")`
 * call sites and dynamic keys. New code should call the typed `m["a.b"]()`
 * so unused messages tree-shake.
 */
export const createTranslator = (messages: object): TFunction => {
  const lookup = messages as Record<string, MessageFn | undefined>;

  // The i18next format compiles sibling keys such as `mode.image_to_video` and
  // `mode.image_to_image` into one `mode.image_to` message chosen by
  // `context`, so a dynamic key has to be split back into that pair.
  const fromContext = (key: string, params?: TranslateParams) => {
    const split = key.lastIndexOf("_");
    if (split <= key.lastIndexOf(".")) return undefined;
    const base = key.slice(0, split);
    const text = lookup[base]?.({
      ...params,
      context: key.slice(split + 1),
    } as never);
    // A message with no variant for this context answers with its own key.
    return text === base ? undefined : text;
  };

  return (key, params) => {
    const message = lookup[key];
    if (message) return message(params as never);
    return fromContext(key, params) ?? params?.defaultValue ?? key;
  };
};
