import type { FC } from "react";

import { edition } from "#edition";
import { useLocation } from "react-router";
import { ChevronLeftIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate, useRouteBack } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

/** Phone-only floating back button for pushed screens (the top bar is gone). */
export const MobileBackButton: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();
  const goBack = useRouteBack();

  if (edition.rootPaths.includes(pathname)) return null;

  return (
    <Button
      variant="glass"
      size="icon-sm"
      shape="pill"
      aria-label={t("components.custom.errorState.back")}
      onClick={goBack}
      className="fixed start-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 lg:hidden"
    >
      <ChevronLeftIcon className="rtl:rotate-180" aria-hidden />
    </Button>
  );
};
