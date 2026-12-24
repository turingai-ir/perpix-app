import { UserRoundIcon, VideoIcon } from "@animateicons/react/lucide";

import { APP_ROUTES_KEY } from "@/app/router/routes";

import type { Edition, EditionNavItem } from "../types";

const { profile, studio } = APP_ROUTES_KEY;

const PLACES: EditionNavItem[] = [
  {
    key: "studio",
    label: "pages.app.layout.mobileNav.myVideos",
    href: studio.path,
    Icon: VideoIcon,
    tone: "video",
  },
  {
    key: "account",
    label: "pages.app.layout.mobileNav.account",
    href: profile.root.path,
    Icon: UserRoundIcon,
  },
];

/** The Android app: the user's videos and their account. */
export const edition: Edition = {
  sidebar: PLACES,
  tabs: PLACES,
  rootPaths: [studio.path, profile.settings.path, profile.payments.path],
  hasPhoneMenu: false,
  hasWallet: false,
  hasTaskHistory: false,
  planKinds: ["caption"],
  // A task started on the web ends here too, but its page and the gallery are not in this edition.
  getTaskUrl: () => studio.path,
};
