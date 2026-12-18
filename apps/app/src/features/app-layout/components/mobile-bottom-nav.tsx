import { useMemo, type FC } from "react";
import { Link as RouterLink, useLocation } from "react-router";
import {
  HouseIcon,
  ImageIcon,
  LayoutGridIcon,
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

export const MobileBottomNav: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();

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
    {
      value: APP_ROUTES_KEY.gallery.path,
      label: t("pages.app.layout.sidebar.menu.gallery.label"),
      Icon: LayoutGridIcon,
    },
  ];

  const active =
    items.find(
      (item) =>
        item.value === pathname ||
        (item.value !== APP_ROUTES_KEY.app.path &&
          pathname.startsWith(item.value)),
    )?.value ?? "";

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
      className="lg:hidden"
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
      </BottomNavigationList>
    </BottomNavigation>
  );
};
