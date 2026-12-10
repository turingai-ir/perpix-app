import type { FC } from "react";
import { useLocation, useMatches } from "react-router";
import { useImmerAtom } from "jotai-immer";
import { ChevronLeftIcon, MenuIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate, useRouteBack } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { appLayoutAtom } from "../model/app-layout-state";

const TAB_ROOTS: string[] = [
  APP_ROUTES_KEY.gallery.path,
  APP_ROUTES_KEY.generation.image.path,
  APP_ROUTES_KEY.generation.video.path,
];

/**
 * Phone-only glass top bar: title from the route handle, back button on pushed screens,
 * and quick menu drawer trigger.
 */
export const AppTopBar: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();
  const goBack = useRouteBack();
  const matches = useMatches();
  const [appLayoutState, setAppLayoutState] = useImmerAtom(appLayoutAtom);

  if (pathname === APP_ROUTES_KEY.app.path) return null;

  const handle = matches[matches.length - 1]?.handle as
    | { title?: string }
    | undefined;
  const title = handle?.title ? t(handle.title) : "";
  const isTabRoot = TAB_ROOTS.includes(pathname);

  return (
    <header
      data-app-top-bar
      className="sticky top-0 z-20 flex min-h-13 items-center gap-2 border-b glass border-glass-edge-light bg-sidebar/32 bg-[radial-gradient(ellipse_at_50%_-40%,var(--ambient-brand),transparent_70%)] px-3 pt-[env(safe-area-inset-top)] inset-shadow-highlight lg:hidden"
    >
      {isTabRoot ? null : (
        <Button
          variant="glass"
          size="icon-sm"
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
        className="px-1.5"
      >
        {title}
      </Typography>
      <Button
        variant="glass"
        size="icon-sm"
        shape="pill"
        className="ms-auto"
        aria-expanded={appLayoutState.isSidebarOpen}
        aria-label={t("pages.app.layout.sidebar.toggle.menu")}
        onClick={() =>
          setAppLayoutState((draft) => {
            draft.isSidebarOpen = !draft.isSidebarOpen;
          })
        }
      >
        <MenuIcon aria-hidden="true" className="size-4" />
      </Button>
    </header>
  );
};
