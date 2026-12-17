import { toast } from "@perpix/ui/components/toast";
import { i18n } from "@/shared/i18n";

const CHECK_INTERVAL_MS = 2 * 60 * 1000;

let updateAvailable = false;
let lastCheckedAt = 0;
let checking: Promise<boolean> | null = null;
let notified = false;
let started = false;

export function isAppUpdateAvailable(): boolean {
  return updateAvailable;
}

export async function checkForAppUpdate(): Promise<boolean> {
  if (import.meta.env.DEV || updateAvailable) return updateAvailable;

  const now = Date.now();
  if (now - lastCheckedAt < CHECK_INTERVAL_MS) return false;
  if (checking) return checking;

  lastCheckedAt = now;
  checking = (async () => {
    try {
      const response = await fetch(`/version.json?t=${now}`, {
        cache: "no-store",
      });
      if (!response.ok) return false;
      const data = (await response.json()) as { version?: unknown };
      if (
        typeof data.version === "string" &&
        data.version.length > 0 &&
        data.version !== __APP_BUILD_ID__
      ) {
        updateAvailable = true;
        if (!notified) {
          notified = true;
          toast.info(i18n.t("components.custom.errorBoundary.updateToastTitle"), {
            action: {
              label: i18n.t("components.custom.errorBoundary.updateToastAction"),
              onClick: () => window.location.reload(),
            },
          });
        }
        return true;
      }
    } catch {
      // Offline or transient failure: ignore and try on next visibility/online event.
    } finally {
      checking = null;
    }
    return false;
  })();

  return checking;
}

/** Checks for a newly deployed build when the user returns to the app or regains connectivity. */
export function startVersionCheck(): void {
  if (started || import.meta.env.DEV) return;
  started = true;

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      void checkForAppUpdate();
    }
  });
  window.addEventListener("online", () => {
    void checkForAppUpdate();
  });
}
