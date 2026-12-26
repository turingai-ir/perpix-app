import { WandSparklesIcon } from "@animateicons/react/lucide";

import { APP_ROUTES_KEY } from "@/app/router/routes";

import type { EditionNavItem } from "./types";

const { studio } = APP_ROUTES_KEY;

/**
 * The studio's menu item and tab, which every edition has. They live here because the studio edition must not
 * import `web/`: the build refuses it.
 */
export const studioSidebarItem: EditionNavItem = {
  key: "studio",
  label: "pages.app.layout.sidebar.menu.studio.label",
  href: studio.path,
  Icon: WandSparklesIcon,
  tone: "video",
  badge: "pages.app.layout.sidebar.menu.studio.badge",
};

export const studioTab: EditionNavItem = {
  key: "studio",
  label: "pages.app.layout.mobileNav.studio",
  href: studio.path,
  Icon: WandSparklesIcon,
};
