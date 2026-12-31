import { isStoreBuild } from "@/shared/lib/app-store";

type ClarityApi = typeof import("@microsoft/clarity").default;

const CLARITY_PROJECT_ID = import.meta.env.VITE_APP_CLARITY_PROJECT_ID;
/** Development stays off unless VITE_APP_CLARITY_IN_DEV=true, to try Clarity on localhost. */
const IS_CLARITY_ENABLED =
  Boolean(CLARITY_PROJECT_ID) &&
  // Session recording is not named in the privacy policy, which the stores check.
  !isStoreBuild() &&
  (!import.meta.env.DEV || import.meta.env.VITE_APP_CLARITY_IN_DEV === "true");

/** Sessions upgraded for errors in this page load; Clarity's upgrade quota is limited. */
const MAX_UPGRADES = 3;
/** Events captured before Clarity finishes loading, bounded so a blocked SDK cannot leak memory. */
const MAX_PENDING_EVENTS = 50;

let started = false;
let clarityApi: ClarityApi | null = null;
let upgrades = 0;
const reportedErrors = new Set<string>();
/** Latest value per tag, kept until Clarity has started. */
const pendingTags = new Map<string, string>();
const pendingEvents: string[] = [];

/** Every call is a no-op in development (unless opted in) or while no project id is configured. */
function run(action: () => void) {
  if (!started) return;
  try {
    action();
  } catch {
    // Analytics must never break the app.
  }
}

/** Starts Clarity once the page is idle, so it never competes with boot. */
function initAnalytics() {
  if (!IS_CLARITY_ENABLED || started) return;
  const start = () => {
    started = true;
    startClarity();
  };
  if (document.readyState === "complete") {
    setTimeout(start, 0);
    return;
  }
  window.addEventListener("load", () => setTimeout(start, 0), { once: true });
}

async function startClarity() {
  try {
    const { default: Clarity } = await import("@microsoft/clarity");
    clarityApi = Clarity;
    Clarity.init(CLARITY_PROJECT_ID as string);
    Clarity.setTag("release", __APP_RELEASE__);
    Clarity.setTag(
      "display_mode",
      window.matchMedia("(display-mode: standalone)").matches
        ? "pwa"
        : "browser",
    );
    pendingTags.forEach((value, key) => Clarity.setTag(key, value));
    pendingTags.clear();
    for (const name of pendingEvents) Clarity.event(name);
    pendingEvents.length = 0;
  } catch {
    // Analytics must never break the app.
  }
}

/** A filter dimension in Clarity. Values must carry no user data. */
function setAnalyticsTag(key: string, value: string) {
  if (!started || !clarityApi) {
    pendingTags.set(key, value);
    return;
  }
  const api = clarityApi;
  run(() => api.setTag(key, value));
}

/** A named moment to filter sessions by, such as a finished generation. */
function trackEvent(name: string) {
  if (!IS_CLARITY_ENABLED) return;
  if (!started || !clarityApi) {
    if (pendingEvents.length < MAX_PENDING_EVENTS) pendingEvents.push(name);
    return;
  }
  const api = clarityApi;
  run(() => api.event(name));
}

/** Marks the session as a failure so Clarity keeps and surfaces its recording. */
function trackError(name: string) {
  if (reportedErrors.has(name) || !clarityApi) return;
  reportedErrors.add(name);
  const api = clarityApi;
  run(() => {
    api.event(`error:${name}`);
    if (upgrades >= MAX_UPGRADES) return;
    upgrades += 1;
    api.upgrade("error");
  });
}

export { initAnalytics, setAnalyticsTag, trackEvent, trackError };
