import { APP_ROUTES_KEY } from "@/app/router/routes";

import type { Edition, EditionNavItem } from "../types";
import { edition as web } from "../web";

const { studio } = APP_ROUTES_KEY;

/** The website's menu items for the pages this app has, so an item is written once. */
const onlyStudio = (items: EditionNavItem[]) =>
  items.filter(({ href }) => href === studio.path);

/** The Android app: the website with the studio as its only product. */
export const edition: Edition = {
  sidebar: onlyStudio(web.sidebar),
  tabs: onlyStudio(web.tabs),
  rootPaths: [studio.path],
  hasWallet: false,
  hasTaskHistory: false,
  planKinds: ["caption"],
  // A task started on the web ends here too, but its page and the gallery are not in this edition.
  getTaskUrl: () => studio.path,
};
