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

  return (key, params) => {
    const message = lookup[key];
    if (!message) return params?.defaultValue ?? key;
    return message(params as never);
  };
};
