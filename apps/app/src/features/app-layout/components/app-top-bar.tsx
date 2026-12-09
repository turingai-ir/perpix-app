import type { FC } from "react";
import { useLocation, useMatches } from "react-router";
import { ChevronLeftIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate, useRouteBack } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const TAB_ROOTS: string[] = [
  APP_ROUTES_KEY.gallery.path,
  APP_ROUTES_KEY.generation.image.path,
  APP_ROUTES_KEY.generation.video.path,
];

/**
 * Phone-only glass top bar: title from the route handle, back button on pushed screens.
 * The dashboard draws its own identity bar, so it is skipped here.
 */
export const AppTopBar: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();
  const goBack = useRouteBack();
  const matches = useMatches();

  if (pathname === APP_ROUTES_KEY.app.path) return null;

  const handle = matches[matches.length - 1]?.handle as
    | { title?: string }
    | undefined;
  const title = handle?.title ? t(handle.title) : "";
  const isTabRoot = TAB_ROOTS.includes(pathname);

  return (
    <header
      data-app-top-bar
      className="glass sticky top-0 z-20 flex min-h-12 items-center gap-2 border-b-0 px-2 pt-[env(safe-area-inset-top)] lg:hidden"
    >
      {isTabRoot ? null : (
        <Button
          variant="ghost"
          size="icon"
          shape="pill"
          aria-label={t("components.custom.errorState.back")}
          onClick={goBack}
        >
          <ChevronLeftIcon className="rtl:rotate-180" aria-hidden />
        </Button>
      )}
      <Typography
        variant="headline"
        weight="semibold"
        truncate
        className="px-2"
      >
        {title}
      </Typography>
    </header>
  );
};
