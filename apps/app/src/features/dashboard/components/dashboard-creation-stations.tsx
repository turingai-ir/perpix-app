import {
  ImageIcon,
  VideoIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useFxScene } from "@/shared/fx/use-fx-scene";
import { tileGlowScene } from "@/shared/fx/scenes/tile-glow";
import { companionScene } from "@/shared/fx/scenes/companion";

// Module-level so the scene factories stay stable; targets are looked up lazily each frame.
const glowScene = tileGlowScene(() =>
  Array.from(
    document.querySelectorAll<HTMLElement>("[data-dashboard-primary-action]"),
  ),
);
const companionPeek = companionScene(() =>
  document.querySelector<HTMLElement>("[data-companion-anchor]"),
);

export type CreativeMode = "image" | "video" | "studio";

const STATIONS = [
  {
    mode: "image",
    Icon: ImageIcon,
    titleKey: "pages.root.dashboard.actions.image",
    hintKey: "pages.root.dashboard.quickHints.image",
  },
  {
    mode: "video",
    Icon: VideoIcon,
    titleKey: "pages.root.dashboard.actions.video",
    hintKey: "pages.root.dashboard.quickHints.video",
  },
  {
    mode: "studio",
    Icon: WandSparklesIcon,
    titleKey: "pages.app.layout.mobileNav.studio",
    hintKey: "pages.root.dashboard.quickHints.studio",
  },
] as const;

interface DashboardCreationStationsProps {
  onEnter: (mode: CreativeMode) => void;
  /** `working` while a generation runs; the companion hums faster. */
  mood?: "idle" | "working";
}

/**
 * Liquid Glass native app launchpad: 3 tactile glass tiles lit by the shared PixiJS layer (tile glow follows the finger),
 * with ultra-clear 2-word hints so anyone can start immediately.
 */
export function DashboardCreationStations({
  onEnter,
  mood = "idle",
}: DashboardCreationStationsProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  useFxScene(glowScene);
  useFxScene(companionPeek);

  return (
    <section
      className="relative isolate mt-6 rounded-panel"
      aria-label={t("pages.root.dashboard.choice.title")}
    >
      <span
        aria-hidden="true"
        data-companion-anchor
        data-mood={mood}
        className="pointer-events-none absolute end-5 -top-7 size-12"
      />
      <div className="relative z-1 grid grid-cols-3 gap-2.5 sm:gap-block">
        {STATIONS.map(({ mode, Icon, titleKey, hintKey }) => (
          <Card
            key={mode}
            variant="flat"
            padding="sm"
            interactive
            data-mode={mode}
            data-dashboard-primary-action
            render={<button type="button" />}
            onClick={() => onEnter(mode)}
            onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
            onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
            onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
            className="relative w-full min-w-0 items-center justify-center gap-1.5 py-3.5 text-center sm:flex-row sm:justify-start sm:gap-3 sm:px-inset sm:py-4 sm:text-start"
          >
            <Badge
              variant="tinted"
              size="xs"
              className={cn(
                "absolute start-1.5 top-1.5 sm:static sm:order-last sm:ms-auto",
                mode === "image" &&
                  "border-(--image-accent)/30 bg-(--image-accent-soft) text-(--image-accent)",
                mode === "video" &&
                  "border-(--video-accent)/30 bg-(--video-accent-soft) text-(--video-accent)",
                mode === "studio" &&
                  "border-primary/30 bg-primary/12 text-primary",
              )}
            >
              AI
            </Badge>
            <span
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-card [&_svg]:size-5",
                mode === "image" &&
                  "border border-(--image-accent)/25 bg-(--image-accent-soft) text-(--image-accent) inset-shadow-highlight-sm",
                mode === "video" &&
                  "border border-(--video-accent)/25 bg-(--video-accent-soft) text-(--video-accent) inset-shadow-highlight-sm",
                mode === "studio" &&
                  "border border-primary/25 bg-primary/12 text-primary inset-shadow-highlight-sm",
              )}
              aria-hidden="true"
            >
              <Icon />
            </span>
            <span className="min-w-0">
              <Typography
                variant="footnote"
                weight="semibold"
                truncate
                className="block max-w-full sm:text-subhead"
              >
                {t(titleKey)}
              </Typography>
              <Typography
                variant="caption"
                tone="muted"
                truncate
                className="mt-0.5 block max-w-full"
              >
                {t(hintKey)}
              </Typography>
            </span>
          </Card>
        ))}
      </div>
    </section>
  );
}
