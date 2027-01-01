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
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { preloadRoute } from "@/app/router/route-preload";
import { useAppTranslate } from "@/shared/hooks";
import { useKeyboardViewport } from "@/shared/hooks/use-keyboard-viewport";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useFxScene } from "@/shared/fx/use-fx-scene";
import { inkBubbleScene } from "@/shared/fx/scenes/ink-bubble";
import { useSupportEntry } from "../hooks/use-support-entry";
import { appLayoutAtom } from "../model/app-layout-state";

const MENU_VALUE = "__menu__";

// Built once: the same element lets React skip the animated icon when the bar renders again.
const TABS = edition.tabs.map(({ Icon, ...tab }) => ({
  ...tab,
  icon: <Icon aria-hidden className="[&_svg]:size-5" />,
}));
const MENU_ICON = <MenuIcon aria-hidden className="[&_svg]:size-5" />;

export const MobileBottomNav: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();
  // Keeps `data-keyboard` on <html>, which hides the bar while someone types.
  useKeyboardViewport();
  const [appLayoutState, setAppLayoutState] = useAtom(appLayoutAtom);
  const { unread } = useSupportEntry();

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
      variant="glass"
      position="fixed"
      size="default"
      showLabels="always"
      aria-label={t("pages.app.layout.mobileNav.label")}
      className="max-lg:[view-transition-name:app-bottom-nav] lg:hidden [html[data-keyboard]_&]:hidden"
    >
      <BottomNavigationList>
        {TABS.map(({ key, href, label, icon, hue }) => (
          <BottomNavigationItem
            key={key}
            value={href}
            hue={hue}
            icon={icon}
            label={t(label)}
            onPointerDown={() => preloadRoute(href)}
            render={<RouterLink to={href} prefetch="intent" viewTransition />}
          />
        ))}
        <BottomNavigationItem
          value={MENU_VALUE}
          icon={MENU_ICON}
          badge={unread ? unread.toLocaleString("fa-IR") : undefined}
          label={t("pages.app.layout.sidebar.toggle.menu")}
          aria-expanded={appLayoutState.isSidebarOpen}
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
