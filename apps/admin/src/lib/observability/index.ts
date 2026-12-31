import type { ErrorEvent } from "@sentry/react";

// Optional: without a DSN (and in development) the admin reports nothing.
const SENTRY_DSN = import.meta.env.DEV
  ? undefined
  : import.meta.env.VITE_ADMIN_SENTRY_DSN;

type SentryModule = typeof import("@sentry/react");

let sentryModulePromise: Promise<SentryModule> | undefined;

/** Tags an event so it can be filtered: what kind of failure it is, and which page it happened on. */
function categorize(event: ErrorEvent, pathname: string): ErrorEvent {
  const mechanism = event.exception?.values?.[0]?.mechanism?.type ?? "";
  let category = "handled";

  if (event.logger === "console") {
    category = "console";
  } else if (/onerror|onunhandledrejection|global/.test(mechanism)) {
    category = "unhandled";
  }

  // Only the first path segment: ids further down would give every page its own tag value.
  const area = pathname.split("/")[1] || "home";

  event.tags = { service: "admin", category, area, ...event.tags };
  return event;
}

async function getSentry() {
  if (!SENTRY_DSN) {
    return null;
  }

  sentryModulePromise ??= import("@sentry/react").then((Sentry) => {
    Sentry.init({
      dsn: SENTRY_DSN,
      release: __APP_RELEASE__,
      // The defaults already catch uncaught errors and rejected promises.
      integrations: [
        Sentry.captureConsoleIntegration({ levels: ["warn", "error"] }),
      ],
      tracesSampleRate: 0,
      beforeSend: (event) => categorize(event, window.location.pathname),
    });

    return Sentry;
  });

  return sentryModulePromise;
}

/** Starts reporting at once, so uncaught errors are not lost before the first handled one. */
function initObservability() {
  void getSentry();
}

function captureError(error: unknown, componentStack?: string) {
  if (import.meta.env.DEV) {
    console.error("ErrorBoundary caught an error:", error, componentStack);
  }

  void getSentry().then((Sentry) => {
    Sentry?.withScope((scope) => {
      if (componentStack) {
        scope.setTag("category", "render");
        scope.setContext("react", { componentStack });
      }

      Sentry.captureException(error);
    });
  });
}

export { captureError, initObservability };
