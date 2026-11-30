import type { Plugin } from "vite-plus";

import type { I18nCompileOptions } from "./config.js";

/** Compiles the consumer's messages on dev/build; message edits hot-reload. */
export declare const perpixI18n: (options?: I18nCompileOptions) => Plugin[];
