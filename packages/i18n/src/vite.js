import { paraglideVitePlugin } from "@inlang/paraglide-js";

import { resolveCompileOptions } from "./config.js";

/**
 * Compiles the consumer's messages on dev/build; message edits hot-reload.
 * Plain JS because Vite loads it from the config without a TS loader.
 * @param {import("./config.js").I18nCompileOptions} [options]
 */
export const perpixI18n = (options) =>
  paraglideVitePlugin(resolveCompileOptions(options));
