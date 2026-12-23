import { memo, useMemo, type ComponentType, type FC } from "react";
import { NavLink } from "react-router";
import {
  HouseIcon,
  ImageIcon,
  LayoutGridIcon,
  TerminalIcon,
  VideoIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";
import { Badge } from "@perpix/ui/components/badge";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { IconTile } from "./sidebar-parts";
import { useAppTranslate } from "@/shared/hooks";
import { cn } from "@/shared/lib/utils";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { preloadRoute } from "@/app/router/route-preload";
import { APP_I18_KEYS } from "@/shared/i18n";
import { isStoreBuild } from "@/shared/lib/app-store";

type SidebarMenuItem = {
  key: string;
  label: string;
  href: string;
  Icon: ComponentType<{ "aria-hidden"?: boolean; className?: string }>;
  tone: "neutral" | "image" | "video";
  badge?: string;
};

const NAV_LINK_CLASS = [
  "group/link relative flex min-h-11 w-full min-w-0 items-center gap-3 overflow-hidden rounded-control border border-transparent px-2.5 py-2 text-muted-foreground no-underline",
  "[--item-accent:var(--primary)] [--item-glow:color-mix(in_srgb,var(--primary)_18%,transparent)]",
  "data-[tone=image]:[--item-accent:var(--image-accent)] data-[tone=image]:[--item-glow:var(--image-accent-soft)]",
  "data-[tone=video]:[--item-accent:var(--video-accent)] data-[tone=video]:[--item-glow:var(--video-accent-soft)]",
  "transition-[background-color,border-color,color,transform,box-shadow] duration-(--duration-press) ease-(--ease-spring)",
  "before:absolute before:inset-y-2.5 before:start-0 before:w-0.5 before:scale-y-0 before:rounded-full before:bg-(--item-accent) before:opacity-0 before:shadow-[0_0_12px_var(--item-accent)] before:transition-[opacity,transform] before:duration-200 before:content-['']",
  "aria-[current=page]:border-glass-edge-light aria-[current=page]:bg-linear-110 aria-[current=page]:from-(--item-glow) aria-[current=page]:to-foreground/5 aria-[current=page]:text-foreground aria-[current=page]:inset-shadow-highlight aria-[current=page]:shadow-[0_6px_20px_var(--item-glow)] aria-[current=page]:before:scale-y-100 aria-[current=page]:before:opacity-100",
  "hover-capable:hover:border-glass-edge-light hover-capable:hover:bg-foreground/8 hover-capable:hover:text-foreground hover-capable:hover:inset-shadow-highlight-sm active:scale-[0.985]",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
  "motion-reduce:transition-none motion-reduce:before:transition-none motion-reduce:active:scale-100",
].join(" ");

const NAV_ICON_CLASS =
  "size-8 rounded-control border-glass-edge-light bg-foreground/8 text-muted-foreground inset-shadow-highlight-sm transition-[background-color,border-color,color,transform,box-shadow] duration-(--duration-press) ease-(--ease-spring) group-hover/link:bg-(--item-glow) group-hover/link:text-(--item-accent) group-hover/link:inset-shadow-highlight group-hover/link:shadow-[0_0_16px_var(--item-glow)] group-aria-[current=page]/link:bg-(--item-glow) group-aria-[current=page]/link:text-(--item-accent) group-aria-[current=page]/link:inset-shadow-highlight group-aria-[current=page]/link:shadow-[0_0_16px_var(--item-glow)] motion-reduce:transition-none";

const AppLayoutSidebarNavigation: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  const menuItems: SidebarMenuItem[] = useMemo(
    () => [
      {
        key: "home",
        label: t("pages.app.layout.sidebar.menu.home.label"),
        href: APP_ROUTES_KEY.app.path,
        Icon: HouseIcon,
        tone: "neutral",
      },
      {
        key: "image-generations",
        label: t("pages.app.layout.sidebar.menu.imageGeneration.label"),
        href: APP_ROUTES_KEY.generation.image.path,
        Icon: ImageIcon,
        tone: "image",
        badge: t("pages.app.layout.sidebar.menu.imageGeneration.badge"),
      },
      {
        key: "video-generation",
        label: t("pages.app.layout.sidebar.menu.videoGeneration.label"),
        href: APP_ROUTES_KEY.generation.video.path,
        Icon: VideoIcon,
        tone: "video",
        badge: t("pages.app.layout.sidebar.menu.videoGeneration.badge"),
      },
      {
        key: "studio",
        label: t("pages.app.layout.sidebar.menu.studio.label"),
        href: APP_ROUTES_KEY.studio.path,
        Icon: WandSparklesIcon,
        tone: "video",
        badge: t("pages.app.layout.sidebar.menu.studio.badge"),
      },
      {
        key: "gallery",
        label: t("pages.app.layout.sidebar.menu.gallery.label"),
        href: APP_ROUTES_KEY.gallery.path,
        Icon: LayoutGridIcon,
        tone: "neutral",
      },
      // API keys are used outside the app and bought with wallet credit, which a store build does not sell.
      ...(isStoreBuild()
        ? []
        : [
            {
              key: "developers",
              label: t("pages.developers.navLabel"),
              href: APP_ROUTES_KEY.developers.path,
              Icon: TerminalIcon,
              tone: "neutral" as const,
            },
          ]),
    ],
    [t],
  );

  return (
    <ul className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0">
      {menuItems.map(({ key, label, href, Icon, tone, badge }) => (
        <li
          key={key}
          className={cn(
            "min-w-0",
            key === "gallery" && "mt-2 border-t border-glass-edge-light pt-2.5",
          )}
        >
          <NavLink
            to={href}
            end={key === "home"}
            prefetch="intent"
            viewTransition
            data-tone={tone}
            className={NAV_LINK_CLASS}
            onMouseEnter={(e) => {
              triggerChildIcons(e.currentTarget, true);
              preloadRoute(href);
            }}
            onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
            onPointerDown={(e) => {
              pulseChildIcons(e.currentTarget);
              preloadRoute(href);
            }}
          >
            <IconTile className={NAV_ICON_CLASS}>
              <Icon aria-hidden className="size-4.5" />
            </IconTile>
            <span className="truncate text-subhead font-semibold">{label}</span>
            {badge ? (
              <Badge
                variant={key === "studio" ? "brand" : "outline"}
                size="sm"
                className={cn(
                  "ms-auto",
                  key === "image-generations" &&
                    "border-(--image-accent)/30 bg-(--image-accent-soft) text-(--image-accent)",
                  key === "video-generation" &&
                    "border-(--video-accent)/30 bg-(--video-accent-soft) text-(--video-accent)",
                )}
              >
                {badge}
              </Badge>
            ) : null}
          </NavLink>
        </li>
      ))}
    </ul>
  );
};

export default memo(AppLayoutSidebarNavigation);
