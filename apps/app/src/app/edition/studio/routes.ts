import { redirect } from "react-router";

import { APP_ROUTES_KEY } from "@/app/router/routes";

import type { EditionRoutes } from "../types";

export const editionRoutes: EditionRoutes = {
  app: [{ index: true, loader: () => redirect(APP_ROUTES_KEY.studio.path) }],
  standalone: [],
};
