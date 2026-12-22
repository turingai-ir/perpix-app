import { sessionStore } from "@/features/auth";
import { initAnalytics, setAnalyticsTag } from "@/shared/lib/analytics";
import { setErrorTag, setErrorUser } from "@/shared/lib/observability";

import { accessTokenSubject } from "./access-token-subject";
import type { router as appRouter } from "./router/router";

/** The route pattern, such as /studio/:designUuid, so ids never split one page into thousands. */
function routePattern(state: (typeof appRouter)["state"]): string {
  const paths = state.matches.flatMap(({ route }) =>
    route.path ? [route.path] : [],
  );

  return paths.at(-1) ?? state.location.pathname;
}

function initAppAnalytics(router: typeof appRouter) {
  initAnalytics();

  const reportAuth = () => {
    setAnalyticsTag("auth", sessionStore.getStatus());
    setErrorTag("auth", sessionStore.getStatus());
    setErrorUser(accessTokenSubject(sessionStore.getAccessToken()));
  };

  reportAuth();
  sessionStore.subscribe(reportAuth);

  let lastRoute = "";
  const reportRoute = (state: typeof router.state) => {
    if (state.navigation.state !== "idle") return;
    const route = routePattern(state);
    if (route === lastRoute) return;
    lastRoute = route;
    setAnalyticsTag("route", route);
    setErrorTag("route", route);
  };

  reportRoute(router.state);
  router.subscribe(reportRoute);
}

export { initAppAnalytics };
