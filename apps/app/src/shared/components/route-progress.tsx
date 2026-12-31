import { useEffect, useState, type FC } from "react";
import { useNavigation } from "react-router";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const SHOW_AFTER_MS = 180;

/** Top-edge progress bar shown whenever a route transition outlasts 180ms. */
export const RouteProgress: FC = () => {
  const navigation = useNavigation();
  const busy = navigation.state !== "idle";
  const [visible, setVisible] = useState(false);
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  useEffect(() => {
    if (!busy) {
      setVisible(false);
      return;
    }
    const id = window.setTimeout(() => setVisible(true), SHOW_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [busy]);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label={t("components.custom.routeProgress.label")}
      data-route-progress
      className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-50 h-[3px] overflow-hidden bg-primary/20"
    >
      <div className="absolute inset-y-0 animate-indeterminate-progress rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
    </div>
  );
};
