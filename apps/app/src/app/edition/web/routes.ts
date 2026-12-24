import { redirect } from "react-router";

import { loadRouteModule } from "@/app/router/dynamic-import-recovery";
import { lazyPage } from "@/app/router/lazy-page";
import { APP_ROUTES_KEY } from "@/app/router/routes";

import type { EditionRoutes } from "../types";

export const editionRoutes: EditionRoutes = {
  app: [
    {
      index: true,
      lazy: {
        loader: async () =>
          (await loadRouteModule(() => import("@/pages/(app)/loader"))).loader,
        Component: async () =>
          (await loadRouteModule(() => import("@/pages/(app)/page"))).default,
      },
      handle: {
        title: APP_ROUTES_KEY.app.meta.title,
      },
    },
    {
      path: APP_ROUTES_KEY.generation.image.path,
      lazy: {
        loader: async () =>
          (
            await loadRouteModule(
              () => import("@/pages/(app)/generation/models.loader"),
            )
          ).loader,
      },
      children: [
        {
          index: true,
          lazy: lazyPage(() => import("@/pages/(app)/generation/image/page")),
          handle: {
            title: APP_ROUTES_KEY.generation.image.meta.title,
          },
        },
        {
          path: APP_ROUTES_KEY.generation.image.history.path,
          lazy: lazyPage(() => import("@/pages/(app)/generation/image/page")),
          handle: {
            title: APP_ROUTES_KEY.generation.image.history.meta.title,
          },
        },
      ],
    },
    {
      path: APP_ROUTES_KEY.generation.video.path,
      lazy: {
        loader: async () =>
          (
            await loadRouteModule(
              () => import("@/pages/(app)/generation/models.loader"),
            )
          ).loader,
      },
      children: [
        {
          index: true,
          lazy: lazyPage(() => import("@/pages/(app)/generation/video/page")),
          handle: {
            title: APP_ROUTES_KEY.generation.video.meta.title,
          },
        },
        {
          path: APP_ROUTES_KEY.generation.video.history.path,
          lazy: lazyPage(() => import("@/pages/(app)/generation/video/page")),
          handle: {
            title: APP_ROUTES_KEY.generation.video.history.meta.title,
          },
        },
      ],
    },
    {
      path: APP_ROUTES_KEY.gallery.path,
      lazy: {
        loader: async () =>
          (await loadRouteModule(() => import("@/pages/(app)/gallery/loader")))
            .loader,
        Component: async () =>
          (await loadRouteModule(() => import("@/pages/(app)/gallery/page")))
            .default,
      },
      handle: {
        title: APP_ROUTES_KEY.gallery.meta.title,
      },
    },
    {
      path: APP_ROUTES_KEY.developers.path,
      lazy: lazyPage(() => import("@/pages/developers/page")),
      handle: {
        title: APP_ROUTES_KEY.developers.meta.title,
        description: APP_ROUTES_KEY.developers.meta.description,
      },
    },
    {
      path: APP_ROUTES_KEY.developers.connect.root.path,
      lazy: lazyPage(() => import("@/pages/developers/page")),
      handle: {
        title: APP_ROUTES_KEY.developers.connect.meta.title,
        description: APP_ROUTES_KEY.developers.connect.meta.description,
      },
    },
    {
      path: APP_ROUTES_KEY.developers.connect.tool.path,
      lazy: lazyPage(() => import("@/pages/developers/connect/page")),
      handle: {
        title: APP_ROUTES_KEY.developers.connect.meta.title,
        description: APP_ROUTES_KEY.developers.connect.meta.description,
      },
    },
    {
      path: APP_ROUTES_KEY.developers.keys.path,
      loader: () => redirect(APP_ROUTES_KEY.developers.path),
    },
    {
      path: APP_ROUTES_KEY.developers.models.path,
      lazy: lazyPage(() => import("@/pages/developers/page")),
      handle: {
        title: APP_ROUTES_KEY.developers.models.meta.title,
        description: APP_ROUTES_KEY.developers.models.meta.description,
      },
    },
    {
      path: APP_ROUTES_KEY.developers.usage.path,
      lazy: lazyPage(() => import("@/pages/developers/page")),
      handle: {
        title: APP_ROUTES_KEY.developers.usage.meta.title,
        description: APP_ROUTES_KEY.developers.usage.meta.description,
      },
    },
  ],
  profile: [
    {
      path: APP_ROUTES_KEY.profile.walletTransactions.path,
      lazy: lazyPage(() => import("@/pages/profile/wallet-transactions/page")),
      handle: {
        title: APP_ROUTES_KEY.profile.walletTransactions.meta.title,
      },
    },
  ],
  standalone: [
    {
      path: APP_ROUTES_KEY.apiShowcase.path,
      lazy: lazyPage(() => import("@/pages/api-landing/page")),
      handle: {
        title: APP_ROUTES_KEY.apiShowcase.meta.title,
        description: APP_ROUTES_KEY.apiShowcase.meta.description,
      },
    },
    {
      path: APP_ROUTES_KEY.designPreview.path,
      lazy: lazyPage(() => import("@/pages/design-preview/page")),
      handle: {
        title: APP_ROUTES_KEY.designPreview.meta.title,
      },
    },
  ],
};
