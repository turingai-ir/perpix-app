import { useMemo, type FC } from "react";
import { Link as RouterLink, useLocation } from "react-router";
import { useAtom } from "jotai";
import {
  HouseIcon,
  ImageIcon,
  MenuIcon,
  VideoIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";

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

  const items = [
    {
      value: APP_ROUTES_KEY.app.path,
      label: t("pages.app.layout.sidebar.menu.home.label"),
      Icon: HouseIcon,
    },
    {
      value: APP_ROUTES_KEY.generation.image.path,
      label: t("pages.app.layout.mobileNav.image"),
      Icon: ImageIcon,
    },
    {
      value: APP_ROUTES_KEY.generation.video.path,
      label: t("pages.app.layout.mobileNav.video"),
      Icon: VideoIcon,
    },
    {
      value: APP_ROUTES_KEY.studio.path,
      label: t("pages.app.layout.mobileNav.studio"),
      Icon: WandSparklesIcon,
    },
  ];

  const active = appLayoutState.isSidebarOpen
    ? MENU_VALUE
    : (items.find(
        (item) =>
          item.value === pathname ||
          (item.value !== APP_ROUTES_KEY.app.path &&
            pathname.startsWith(item.value)),
      )?.value ?? "");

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
        {items.map(({ value, label, Icon }) => (
          <BottomNavigationItem
            key={value}
            value={value}
            icon={<Icon aria-hidden />}
            label={label}
            onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
            onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
            onPointerDown={(e) => {
              pulseChildIcons(e.currentTarget);
              preloadRoute(value);
            }}
            render={<RouterLink to={value} prefetch="intent" viewTransition />}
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
