import { APP_ROUTES_KEY } from "@/app/router/routes";

import { studioSidebarItem, studioTab } from "../studio-places";
import type { Edition } from "../types";

const { studio } = APP_ROUTES_KEY;

/** The Android app: the website with the studio as its only product. */
export const edition: Edition = {
  sidebar: [studioSidebarItem],
  tabs: [studioTab],
  rootPaths: [studio.path],
  hasWallet: false,
  hasTaskHistory: false,
  planKinds: ["caption"],
  // A task started on the web ends here too, but its page and the gallery are not in this edition.
  getTaskUrl: () => studio.path,
};
