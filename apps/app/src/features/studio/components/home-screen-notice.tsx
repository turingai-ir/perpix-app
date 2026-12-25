import { useState } from "react";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { PwaInstallIosDialog, usePwaInstall } from "@/features/pwa";
import { useAppTranslate } from "@/shared/hooks";

const DISMISSED_KEY = "perpix.studio.home-screen-notice";

const wasDismissed = () => {
  try {
    return localStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
};

/**
 * On iPhone and iPad in the browser only: Safari may wipe a site's files after a week of use without a visit to it,
 * and leaves a Home Screen app's alone. That app has storage of its own, so it is best added before the first video.
 */
export function HomeScreenNotice({ hasDesigns }: { hasDesigns: boolean }) {
  const { t } = useAppTranslate();
  const { isIosBrowser, isIosGuideOpen, requestInstall, setIsIosGuideOpen } =
    usePwaInstall();
  const [dismissed, setDismissed] = useState(wasDismissed);
  if (!isIosBrowser || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // It then only stays closed for this visit.
    }
  };

  return (
    <>
      <Alert
        variant="info"
        dismissible
        onOpenChange={dismiss}
        closeLabel={t("features.studio.list.homeScreen.dismiss")}
      >
        <AlertTitle>{t("features.studio.list.homeScreen.title")}</AlertTitle>
        <AlertDescription>
          {t("features.studio.list.homeScreen.body")}
          {hasDesigns ? (
            <> {t("features.studio.list.homeScreen.bodyWithDesigns")}</>
          ) : null}
        </AlertDescription>
        <AlertAction>
          <Button
            variant="tinted"
            size="sm"
            onClick={() => void requestInstall()}
          >
            {t("features.studio.list.homeScreen.action")}
          </Button>
        </AlertAction>
      </Alert>
      <PwaInstallIosDialog
        open={isIosGuideOpen}
        onOpenChange={setIsIosGuideOpen}
      />
    </>
  );
}
