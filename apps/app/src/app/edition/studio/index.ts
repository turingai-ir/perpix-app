import {
  LayoutGridIcon,
  SettingsIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";

import { APP_ROUTES_KEY } from "@/app/router/routes";

import type { Edition } from "../types";

/** The Android app: the studio, with the gallery and settings it needs. */
export const edition: Edition = {
  sidebar: [
    {
      key: "studio",
      label: "pages.app.layout.sidebar.menu.studio.label",
      href: APP_ROUTES_KEY.studio.path,
      Icon: WandSparklesIcon,
      tone: "video",
    },
    {
      key: "gallery",
      label: "pages.app.layout.sidebar.menu.gallery.label",
      href: APP_ROUTES_KEY.gallery.path,
      Icon: LayoutGridIcon,
    },
    {
      key: "settings",
      label: "pages.app.layout.mobileNav.settings",
      href: APP_ROUTES_KEY.profile.root.path,
      Icon: SettingsIcon,
    },
  ],
  tabs: [
    {
      key: "studio",
      label: "pages.app.layout.mobileNav.studio",
      href: APP_ROUTES_KEY.studio.path,
      Icon: WandSparklesIcon,
    },
    {
      key: "gallery",
      label: "pages.app.layout.mobileNav.gallery",
      href: APP_ROUTES_KEY.gallery.path,
      Icon: LayoutGridIcon,
    },
    {
      key: "settings",
      label: "pages.app.layout.mobileNav.settings",
      href: APP_ROUTES_KEY.profile.root.path,
      Icon: SettingsIcon,
    },
  ],
  rootPaths: [
    APP_ROUTES_KEY.studio.path,
    APP_ROUTES_KEY.gallery.path,
    APP_ROUTES_KEY.profile.settings.path,
  ],
  hasTaskHistory: false,
  planKinds: ["caption"],
  // A task started on the web ends here too; its page is not in this edition, its file is in the gallery.
  getTaskUrl: () => APP_ROUTES_KEY.gallery.path,
};
