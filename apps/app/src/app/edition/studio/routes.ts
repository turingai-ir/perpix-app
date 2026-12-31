import { redirect } from "react-router";

import { APP_ROUTES_KEY } from "@/app/router/routes";

import type { EditionRoutes } from "../types";

const { gallery, profile, studio } = APP_ROUTES_KEY;

export const editionRoutes: EditionRoutes = {
  app: [
    { index: true, loader: () => redirect(studio.path) },
    // Studio videos are saved on the phone, not in the gallery; the video picker lists the gallery's own.
    { path: gallery.path, loader: () => redirect(studio.path) },
  ],
  profile: [
    {
      path: profile.walletTransactions.path,
      loader: () => redirect(profile.settings.path),
    },
  ],
  standalone: [],
};
