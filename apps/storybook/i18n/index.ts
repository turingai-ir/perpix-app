import { createI18n } from "@perpix/i18n";

import { m } from "./paraglide/messages.js";
import * as runtime from "./paraglide/runtime.js";

/** Storybook's own messages, through the same wrapper the apps use. */
export const i18n = createI18n(m, runtime);

/** Typed message functions for stories: `m["button.t1"]()`. */
export { m };
