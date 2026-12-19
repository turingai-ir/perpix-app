import type { ErrorEvent } from "@sentry/react";

import { trackError } from "@/shared/lib/analytics";

const SENTRY_DSN = import.meta.env.VITE_APP_SENTRY_DSN;
const IS_SENTRY_ENABLED = !import.meta.env.DEV;

if (IS_SENTRY_ENABLED && !SENTRY_DSN) {
  throw Error("SENTRY_DSN env is required");
}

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

  event.tags = { service: "app", category, area, ...event.tags };
  return event;
}

async function getSentry() {
  if (!IS_SENTRY_ENABLED) {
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

/** Starts reporting at once; loaded on the first handled error, uncaught ones before it would be lost. */
function initObservability() {
  void getSentry();
}

function captureError(error: unknown, componentStack?: string) {
  trackError(error instanceof Error ? error.name : "unknown");
  void getSentry().then((Sentry) => {
    if (!Sentry) {
      return;
    }

    Sentry.withScope((scope) => {
      if (componentStack) {
        scope.setTag("category", "render");
        scope.setContext("react", { componentStack });
      }

      Sentry.captureException(error);
    });
  });
}

type MetricKind = "count" | "distribution";

/** Records a number for Sentry's metrics. Attributes must carry no user data. Does nothing in development. */
function recordMetric(
  kind: MetricKind,
  name: string,
  value: number,
  attributes: Record<string, string | number | boolean>,
) {
  void getSentry().then((Sentry) => {
    Sentry?.metrics[kind](name, value, { attributes });
  });
}

export { captureError, categorize, initObservability, recordMetric };
