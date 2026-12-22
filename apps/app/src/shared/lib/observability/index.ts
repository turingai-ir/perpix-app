import type { ErrorEvent } from "@sentry/react";

import { trackError } from "@/shared/lib/analytics";

import { flowOf, isReportableFailure } from "./flows";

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

interface EventEnvironment {
  fx: string;
  dir: string;
  lang: string;
  coarsePointer: boolean;
  displayMode: "pwa" | "browser";
  online: boolean;
}

/** Device facts that explain bugs only some people see. None of them identifies a person. */
function readEnvironment(): EventEnvironment {
  const root = document.documentElement;

  return {
    fx: root.dataset.fx ?? "unknown",
    dir: root.dir || "ltr",
    lang: root.lang || "unknown",
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
    displayMode: window.matchMedia("(display-mode: standalone)").matches
      ? "pwa"
      : "browser",
    online: navigator.onLine,
  };
}

/** Adds the device facts as filterable tags and one readable context block. */
function addEnvironment(
  event: ErrorEvent,
  environment: EventEnvironment,
): ErrorEvent {
  event.tags = {
    fx: environment.fx,
    display_mode: environment.displayMode,
    dir: environment.dir,
    pointer: environment.coarsePointer ? "coarse" : "fine",
    online: String(environment.online),
    ...event.tags,
  };
  event.contexts = { ...event.contexts, device_ui: { ...environment } };
  return event;
}

/** Browser-extension noise that no code of ours can fix. */
const IGNORED_ERRORS = [
  /ResizeObserver loop (limit exceeded|completed with undelivered notifications)/,
];
const IGNORED_URLS = [/^chrome-extension:/, /^moz-extension:/, /^safari-/];

async function getSentry() {
  if (!IS_SENTRY_ENABLED) {
    return null;
  }

  sentryModulePromise ??= import("@sentry/react").then((Sentry) => {
    Sentry.init({
      dsn: SENTRY_DSN,
      release: __APP_RELEASE__,
      environment: import.meta.env.MODE,
      ignoreErrors: IGNORED_ERRORS,
      denyUrls: IGNORED_URLS,
      maxBreadcrumbs: 50,
      // The defaults already catch uncaught errors and rejected promises.
      integrations: [
        Sentry.captureConsoleIntegration({ levels: ["warn", "error"] }),
      ],
      tracesSampleRate: 0,
      beforeSend: (event) =>
        addEnvironment(
          categorize(event, window.location.pathname),
          readEnvironment(),
        ),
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

/** A tag on every later event, such as the signed-in state or the current route pattern. */
function setErrorTag(key: string, value: string) {
  void getSentry().then((Sentry) => Sentry?.setTag(key, value));
}

/** Labels later events with the user's uuid, never email, phone or name. `null` on sign-out. */
function setErrorUser(id: string | null) {
  void getSentry().then((Sentry) => Sentry?.setUser(id ? { id } : null));
}

/**
 * Leaves a trail for the next error: which call failed, never its body or
 * query. `path` must be the route template, so ids do not reach Sentry.
 */
function recordApiFailure(failure: {
  method: string;
  path: string;
  status: number;
  requestId?: string | null;
}) {
  void getSentry().then((Sentry) => {
    if (!Sentry) return;

    Sentry.addBreadcrumb({
      category: "api",
      level: failure.status >= 500 ? "error" : "warning",
      message: `${failure.method} ${failure.path} -> ${failure.status}`,
      data: { ...failure },
    });

    const flow = flowOf(failure.path);
    if (!flow || !isReportableFailure(failure.status)) return;

    // One issue per flow, call and status, so a wallet outage is not buried in one-off errors.
    trackError(`api_${flow}_${failure.status}`);
    Sentry.withScope((scope) => {
      scope.setTag("category", "business");
      scope.setTag("flow", flow);
      scope.setTag("http_status", String(failure.status));
      scope.setLevel(failure.status >= 500 ? "error" : "warning");
      scope.setFingerprint([
        "api-failure",
        flow,
        failure.method,
        failure.path,
        String(failure.status),
      ]);
      Sentry.captureMessage(
        `${flow}: ${failure.method} ${failure.path} -> ${failure.status}`,
      );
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

export {
  addEnvironment,
  captureError,
  categorize,
  initObservability,
  recordApiFailure,
  recordMetric,
  setErrorTag,
  setErrorUser,
};
export type { EventEnvironment };
