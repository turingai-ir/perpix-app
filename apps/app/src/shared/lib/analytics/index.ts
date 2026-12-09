import Clarity from "@microsoft/clarity";

const CLARITY_PROJECT_ID = import.meta.env.VITE_APP_CLARITY_PROJECT_ID;
const IS_CLARITY_ENABLED = !import.meta.env.DEV && Boolean(CLARITY_PROJECT_ID);

/** Sessions upgraded for errors in this page load; Clarity's upgrade quota is limited. */
const MAX_UPGRADES = 3;

let started = false;
let upgrades = 0;

/** Every call is a no-op in development or while no project id is configured. */
function run(action: () => void) {
  if (!started) return;
  try {
    action();
  } catch {
    // Analytics must never break the app.
  }
}

/** Starts Clarity once and tags the session with what never changes during it. */
function initAnalytics() {
  if (!IS_CLARITY_ENABLED || started) return;
  started = true;
  run(() => {
    Clarity.init(CLARITY_PROJECT_ID as string);
    Clarity.setTag("release", __APP_RELEASE__);
    Clarity.setTag(
      "display_mode",
      window.matchMedia("(display-mode: standalone)").matches
        ? "pwa"
        : "browser",
    );
  });
}

/** A filter dimension in Clarity. Values must carry no user data. */
function setAnalyticsTag(key: string, value: string) {
  run(() => Clarity.setTag(key, value));
}

/** A named moment to filter sessions by, such as a finished generation. */
function trackEvent(name: string) {
  run(() => Clarity.event(name));
}

/** Marks the session as a failure so Clarity keeps and surfaces its recording. */
function trackError(name: string) {
  run(() => {
    Clarity.event(`error:${name}`);
    if (upgrades >= MAX_UPGRADES) return;
    upgrades += 1;
    Clarity.upgrade("error");
  });
}

export { initAnalytics, setAnalyticsTag, trackEvent, trackError };
