import { useMemo, type FC } from "react";
import { Link as RouterLink, useLocation } from "react-router";
import { useAtom } from "jotai";
import { MenuIcon } from "@animateicons/react/lucide";

import { edition } from "#edition";

import {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationList,
} from "@perpix/ui/components/bottom-navigation";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { preloadRoute } from "@/app/router/route-preload";
import { useAppTranslate } from "@/shared/hooks";
import { useKeyboardViewport } from "@/shared/hooks/use-keyboard-viewport";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useFxScene } from "@/shared/fx/use-fx-scene";
import { inkBubbleScene } from "@/shared/fx/scenes/ink-bubble";
import { appLayoutAtom } from "../model/app-layout-state";

const MENU_VALUE = "__menu__";

export const MobileBottomNav: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();
  // Keeps `data-keyboard` on <html>, which hides the bar while someone types.
  useKeyboardViewport();
  const [appLayoutState, setAppLayoutState] = useAtom(appLayoutAtom);

  const active = appLayoutState.isSidebarOpen
    ? MENU_VALUE
    : (edition.tabs.find(
        ({ href }) =>
          href === pathname ||
          (href !== APP_ROUTES_KEY.app.path && pathname.startsWith(href)),
      )?.href ?? "");

  const ink = useMemo(
    () =>
      inkBubbleScene(() =>
        document.querySelector<HTMLElement>(
          '[data-slot="bottom-navigation-item"][data-active="true"]',
        ),
      ),
    [],
  );
  useFxScene(ink);

  return (
    <BottomNavigation
      value={active}
      variant="docked"
      position="fixed"
      size="lg"
      showLabels="always"
      aria-label={t("pages.app.layout.mobileNav.label")}
      className="lg:hidden [html[data-keyboard]_&]:hidden"
    >
      <BottomNavigationList>
        {edition.tabs.map(({ key, href, label, Icon }) => (
          <BottomNavigationItem
            key={key}
            value={href}
            icon={<Icon aria-hidden />}
            label={t(label)}
            onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
            onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
            onPointerDown={(e) => {
              pulseChildIcons(e.currentTarget);
              preloadRoute(href);
            }}
            render={<RouterLink to={href} prefetch="intent" viewTransition />}
          />
        ))}
        <BottomNavigationItem
          value={MENU_VALUE}
          icon={<MenuIcon aria-hidden />}
          label={t("pages.app.layout.sidebar.toggle.menu")}
          aria-expanded={appLayoutState.isSidebarOpen}
          onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
          onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
          onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
          onClick={() =>
            setAppLayoutState((current) => ({
              ...current,
              isSidebarOpen: !current.isSidebarOpen,
            }))
          }
        />
      </BottomNavigationList>
    </BottomNavigation>
  );
};
