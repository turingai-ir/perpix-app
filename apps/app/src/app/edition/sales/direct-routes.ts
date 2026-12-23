import { lazyPage } from "@/app/router/lazy-page";
import { requireSession } from "@/app/router/require-session";
import { APP_ROUTES_KEY } from "@/app/router/routes";

import type { EditionRoutes } from "../types";

export const salesRoutes: EditionRoutes = {
  app: [
    {
      path: APP_ROUTES_KEY.checkout.path,
      lazy: lazyPage(() => import("@/pages/checkout/page")),
      handle: { title: APP_ROUTES_KEY.checkout.meta.title },
    },
  ],
  standalone: [
    {
      // Where the bank sends the buyer back.
      path: APP_ROUTES_KEY.payment.result.path,
      loader: requireSession,
      lazy: lazyPage(() => import("@/pages/payment/result/page")),
      handle: { title: APP_ROUTES_KEY.payment.result.meta.title },
    },
  ],
};
