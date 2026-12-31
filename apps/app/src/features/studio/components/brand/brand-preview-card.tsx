import { useState } from "react";
import { MoonIcon, SunIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import type { BrandKit, LogoPosition } from "../../storage/brand-kit";
import { channelOf } from "./use-ready-form";

const CORNER_CLASS: Record<LogoPosition, string> = {
  "top-left": "top-3 left-3",
  "top-right": "top-3 right-3",
  "bottom-left": "bottom-16 left-3",
  "bottom-right": "bottom-16 right-3",
};

/** Live identity mockup used inside account Brand Settings (no open video required). */
export function BrandPreviewCard({ kit }: { kit: BrandKit }) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const [darkBackdrop, setDarkBackdrop] = useState(true);
  const channel = channelOf(kit);
  const position: LogoPosition = kit.logoPosition ?? "top-left";
  const scale = kit.logoScale ?? 1;
  const opacity = kit.logoOpacity ?? 1;
  const contact = channel === "dm" ? "" : kit.order?.contact;
  const subline = [kit.shopName?.trim(), contact, kit.handle?.trim()]
    .filter(Boolean)
    .join(" · ");
  const headline = kit.ctaText?.trim() || key(`orderLine.${channel}`);

  return (
    <section
      aria-label={key("livePreviewTitle")}
      className="flex flex-col gap-2 rounded-card glass-flat p-inset"
    >
      <div className="flex items-center justify-between gap-2">
        <Typography variant="subhead" weight="semibold">
          {key("livePreviewTitle")}
        </Typography>
        <div className="flex items-center gap-1">
          <Button
            size="icon-xs"
            variant="subtle"
            aria-pressed={darkBackdrop}
            aria-label={key("previewDark")}
            onClick={() => setDarkBackdrop(true)}
          >
            <MoonIcon aria-hidden />
          </Button>
          <Button
            size="icon-xs"
            variant="subtle"
            aria-pressed={!darkBackdrop}
            aria-label={key("previewLight")}
            onClick={() => setDarkBackdrop(false)}
          >
            <SunIcon aria-hidden />
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "relative mx-auto flex aspect-16/10 w-full flex-col items-center justify-center overflow-hidden rounded-card border border-border/60 p-4",
          darkBackdrop
            ? "bg-gradient-to-br from-night via-night/90 to-primary/30 text-night-foreground"
            : "bg-gradient-to-br from-background via-muted to-secondary text-foreground",
        )}
        style={{ fontFamily: kit.fontFamily }}
      >
        {kit.logo ? (
          <img
            src={kit.logo.src}
            alt=""
            aria-hidden
            className={cn(
              "pointer-events-none absolute object-contain",
              CORNER_CLASS[position],
            )}
            style={{
              height: `${Math.round(32 * scale)}px`,
              opacity,
            }}
          />
        ) : null}

        <div className="mb-3 flex items-center gap-1 rounded-full bg-night/70 px-3 py-1 text-subhead font-bold text-night-foreground">
          <span>{key("previewSampleCaption")}</span>
          <span style={{ color: kit.colors.accent }}>
            {key("previewSampleWord")}
          </span>
        </div>

        <div
          className="flex max-w-full flex-col items-center gap-1 rounded-control px-4 py-2 text-center shadow-raised"
          style={{
            backgroundColor: kit.colors.primary,
            color: kit.colors.onPrimary,
          }}
        >
          <span className="truncate text-subhead font-bold">{headline}</span>
          {subline ? (
            <span className="max-w-full truncate text-caption opacity-90">
              {subline}
            </span>
          ) : null}
          {kit.delivery?.trim() ? (
            <span className="max-w-full truncate text-caption opacity-80">
              {kit.delivery.trim()}
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}
