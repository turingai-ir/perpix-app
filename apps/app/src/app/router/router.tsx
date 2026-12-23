import type { ComponentType } from "react";
import {
  createBrowserRouter,
  redirect,
  type LoaderFunctionArgs,
  type MiddlewareFunction,
  type RouteObject,
} from "react-router";

import { APP_ROUTES_KEY } from "./routes";
import { RouteErrorFallback } from "./route-error-fallback";

import RootLayout from "@/pages/(root)/layout";
import { AppLayout } from "@/features/app-layout";
import {
  bootstrapSession,
  getLoginPath,
  getPostLoginPath,
  sessionStore,
} from "@/features/auth";
import { userQueryOptions } from "@/features/user/hooks/user-queries";
import { isStoreBuild } from "@/shared/lib/app-store";
import { queryClient } from "@/shared/lib/react-query";

import { loadRouteModule } from "./dynamic-import-recovery";

/** A route that loads its page on demand, keeping non-initial bundles lean. */
const lazyPage =
  (load: () => Promise<{ default: ComponentType }>) => async () => ({
    // A chunk missing after a deployment reloads the page once (dynamic-import-recovery).
    Component: (await loadRouteModule(load)).default,
  });

const requireSession = async ({ request }: LoaderFunctionArgs) => {
  const status = sessionStore.getStatus();
  const resolved =
    status === "initializing" ? await bootstrapSession() : status;
  if (resolved === "anonymous") {
    const url = new URL(request.url);
    throw redirect(getLoginPath(url.pathname + url.search + url.hash));
  }

  void queryClient.query(userQueryOptions()).catch(() => undefined);

  return null;
};

const requireSessionMiddleware: MiddlewareFunction = async (
  { request },
  next,
) => {
  const status = sessionStore.getStatus();
  if (status !== "authenticated") {
    const resolved =
      status === "initializing" ? await bootstrapSession() : status;
    if (resolved === "anonymous") {
      const url = new URL(request.url);
      throw redirect(getLoginPath(url.pathname + url.search + url.hash));
    }
  }

  void queryClient.query(userQueryOptions()).catch(() => undefined);
  return next();
};

const shouldRevalidateSession = () =>
  sessionStore.getStatus() !== "authenticated";

const redirectIfAuthenticated = async ({ request }: LoaderFunctionArgs) => {
  const status = sessionStore.getStatus();
  if (status === "anonymous") {
    return null;
  }
  const resolved =
    status === "initializing" ? await bootstrapSession() : status;
  if (resolved === "authenticated") {
    throw redirect(getPostLoginPath(new URL(request.url).search));
  }

  return null;
};

/** Buying and API keys: absent from a store build, where these addresses fall through to the home page. */
const directOnlyAppRoutes: RouteObject[] = isStoreBuild()
  ? []
  : [
      {
        path: APP_ROUTES_KEY.checkout.path,
        lazy: lazyPage(() => import("@/pages/checkout/page")),
        handle: {
          title: APP_ROUTES_KEY.checkout.meta.title,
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
    ];

const directOnlyPublicRoutes: RouteObject[] = isStoreBuild()
  ? []
  : [
      {
        path: APP_ROUTES_KEY.apiShowcase.path,
        lazy: lazyPage(() => import("@/pages/api-landing/page")),
        handle: {
          title: APP_ROUTES_KEY.apiShowcase.meta.title,
          description: APP_ROUTES_KEY.apiShowcase.meta.description,
        },
      },
    ];

export const router = createBrowserRouter([
  {
    Component: RootLayout,
    errorElement: <RouteErrorFallback />,
    hydrateFallbackElement: null,
    children: [
      {
        path: APP_ROUTES_KEY.app.path,
        Component: AppLayout,
        middleware: [requireSessionMiddleware],
        shouldRevalidate: shouldRevalidateSession,
        children: [
          {
            index: true,
            lazy: {
              loader: async () =>
                (await loadRouteModule(() => import("@/pages/(app)/loader")))
                  .loader,
              Component: async () =>
                (await loadRouteModule(() => import("@/pages/(app)/page")))
                  .default,
            },
            handle: {
              title: APP_ROUTES_KEY.app.meta.title,
            },
          },
          {
            path: APP_ROUTES_KEY.gallery.path,
            lazy: {
              loader: async () =>
                (
                  await loadRouteModule(
                    () => import("@/pages/(app)/gallery/loader"),
                  )
                ).loader,
              Component: async () =>
                (
                  await loadRouteModule(
                    () => import("@/pages/(app)/gallery/page"),
                  )
                ).default,
            },
            handle: {
              title: APP_ROUTES_KEY.gallery.meta.title,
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
                lazy: lazyPage(
                  () => import("@/pages/(app)/generation/image/page"),
                ),
                handle: {
                  title: APP_ROUTES_KEY.generation.image.meta.title,
                },
              },
              {
                path: APP_ROUTES_KEY.generation.image.history.path,
                lazy: lazyPage(
                  () => import("@/pages/(app)/generation/image/page"),
                ),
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
                lazy: lazyPage(
                  () => import("@/pages/(app)/generation/video/page"),
                ),
                handle: {
                  title: APP_ROUTES_KEY.generation.video.meta.title,
                },
              },
              {
                path: APP_ROUTES_KEY.generation.video.history.path,
                lazy: lazyPage(
                  () => import("@/pages/(app)/generation/video/page"),
                ),
                handle: {
                  title: APP_ROUTES_KEY.generation.video.history.meta.title,
                },
              },
            ],
          },
          {
            path: APP_ROUTES_KEY.profile.root.path,
            lazy: lazyPage(() => import("@/pages/profile/layout")),
            children: [
              {
                index: true,
                loader: () => redirect(APP_ROUTES_KEY.profile.settings.path),
              },
              {
                path: APP_ROUTES_KEY.profile.settings.path,
                lazy: lazyPage(() => import("@/pages/profile/settings/page")),
                handle: {
                  title: APP_ROUTES_KEY.profile.settings.meta.title,
                },
              },
              {
                path: APP_ROUTES_KEY.profile.preferences.path,
                lazy: lazyPage(
                  () => import("@/pages/profile/preferences/page"),
                ),
                handle: {
                  title: APP_ROUTES_KEY.profile.preferences.meta.title,
                },
              },
              {
                path: APP_ROUTES_KEY.profile.payments.path,
                lazy: lazyPage(() => import("@/pages/profile/payments/page")),
                handle: {
                  title: APP_ROUTES_KEY.profile.payments.meta.title,
                },
              },
              {
                path: APP_ROUTES_KEY.profile.walletTransactions.path,
                lazy: lazyPage(
                  () => import("@/pages/profile/wallet-transactions/page"),
                ),
                handle: {
                  title: APP_ROUTES_KEY.profile.walletTransactions.meta.title,
                },
              },
            ],
          },
          ...directOnlyAppRoutes,
          {
            path: APP_ROUTES_KEY.studio.path,
            lazy: lazyPage(() => import("@/pages/studio/page")),
            handle: { title: APP_ROUTES_KEY.studio.meta.title },
          },
        ],
      },
      ...directOnlyPublicRoutes,
      {
        path: APP_ROUTES_KEY.designPreview.path,
        lazy: lazyPage(() => import("@/pages/design-preview/page")),
        handle: {
          title: APP_ROUTES_KEY.designPreview.meta.title,
        },
      },
      {
        path: APP_ROUTES_KEY.studio.design.path,
        lazy: lazyPage(() => import("@/pages/studio/design/page")),
        loader: requireSession,
        handle: { title: APP_ROUTES_KEY.studio.design.meta.title },
      },
      {
        path: APP_ROUTES_KEY.auth.login.path,
        lazy: lazyPage(() => import("@/pages/auth/login/page")),
        loader: redirectIfAuthenticated,
        handle: {
          title: APP_ROUTES_KEY.auth.login.meta.title,
        },
      },
      {
        path: APP_ROUTES_KEY.payment.result.path,
        loader: requireSession,
        lazy: lazyPage(() => import("@/pages/payment/result/page")),
        handle: {
          title: APP_ROUTES_KEY.payment.result.meta.title,
        },
      },
      {
        path: "*",
        loader: () => redirect(APP_ROUTES_KEY.app.path),
      },
    ],
  },
]);
