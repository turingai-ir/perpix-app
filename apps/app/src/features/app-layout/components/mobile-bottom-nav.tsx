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
import { APP_I18_KEYS } from "@/shared/i18n";
import { useFxScene } from "@/shared/fx/use-fx-scene";
import { inkBubbleScene } from "@/shared/fx/scenes/ink-bubble";
import { appLayoutAtom } from "../model/app-layout-state";

const MENU_VALUE = "__menu__";

export const MobileBottomNav: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();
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
      badge: t("pages.app.layout.sidebar.menu.studio.badge"),
    },
  ];

  const active = appLayoutState.isSidebarOpen
    ? MENU_VALUE
    : pathname.startsWith(APP_ROUTES_KEY.gallery.path)
      ? MENU_VALUE
      : (items.find(
          (item) =>
            item.value === pathname ||
            (item.value !== APP_ROUTES_KEY.app.path &&
              pathname.startsWith(item.value)),
        )?.value ?? MENU_VALUE);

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
      size="sm"
      showLabels="always"
      aria-label={t("pages.app.layout.mobileNav.label")}
      className="mb-[env(safe-area-inset-bottom)] max-w-lg lg:hidden"
    >
      <BottomNavigationList>
        {items.map(({ value, label, Icon, badge }) => (
          <BottomNavigationItem
            key={value}
            value={value}
            icon={<Icon aria-hidden />}
            label={label}
            badge={badge}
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
