import { toast } from "@perpix/ui/components/toast";
import { i18n } from "@/shared/i18n";
import { isStoreBuild } from "@/shared/lib/app-store";
import {
  findNativeUpdate,
  isNativeCapacitor,
  openInBrowser,
} from "@/shared/platform";

const CHECK_INTERVAL_MS = 2 * 60 * 1000;

let updateAvailable = false;
let lastCheckedAt = 0;
let checking: Promise<boolean> | null = null;
let notified = false;
let started = false;

export function isAppUpdateAvailable(): boolean {
  return updateAvailable;
}

/** The installed app carries its own files, so a reload updates nothing: it offers the new APK instead. */
async function offerNativeUpdate() {
  const url = await findNativeUpdate();
  if (!url || notified) return;
  notified = true;
  toast.info(i18n.t("components.custom.errorBoundary.updateToastTitle"), {
    // Stays until answered: it is offered once per start.
    duration: 0,
    action: {
      label: i18n.t("components.custom.errorBoundary.updateToastAction"),
      onClick: () => void openInBrowser(url),
    },
  });
}

export async function checkForAppUpdate(): Promise<boolean> {
  if (import.meta.env.DEV || updateAvailable) return updateAvailable;

  const now = Date.now();
  if (now - lastCheckedAt < CHECK_INTERVAL_MS) return false;
  if (checking) return checking;

  lastCheckedAt = now;
  checking = (async () => {
    try {
      if (isNativeCapacitor()) {
        await offerNativeUpdate();
        return false;
      }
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
          toast.info(
            i18n.t("components.custom.errorBoundary.updateToastTitle"),
            {
              action: {
                label: i18n.t(
                  "components.custom.errorBoundary.updateToastAction",
                ),
                onClick: () => window.location.reload(),
              },
            },
          );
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
  // A store updates its own apps, and rejects one that offers an update itself.
  if (started || import.meta.env.DEV || isStoreBuild()) return;
  started = true;
  // The web learns of a new build when a tab comes back; an app is mostly opened fresh.
  if (isNativeCapacitor()) void checkForAppUpdate();

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      void checkForAppUpdate();
    }
  });
  window.addEventListener("online", () => {
    void checkForAppUpdate();
  });
}
