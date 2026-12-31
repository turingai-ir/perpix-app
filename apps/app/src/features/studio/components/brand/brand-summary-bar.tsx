import { PaletteIcon, StoreIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { BrandKit } from "../../storage/brand-kit";
import { channelOf } from "./use-ready-form";

interface BrandSummaryBarProps {
  kit: BrandKit;
  onEditLook: () => void;
  onEditShop: () => void;
}

/** Compact live snapshot of the brand kit with 1-tap jumps to Look and Shop tabs. */
export function BrandSummaryBar({
  kit,
  onEditLook,
  onEditShop,
}: BrandSummaryBarProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const channel = channelOf(kit);
  const subtitle = [
    kit.shopName?.trim(),
    key(`channels.${channel}`),
    kit.order?.contact,
    kit.handle,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-2 rounded-card glass-flat p-3">
      <div className="flex items-center gap-3">
        {kit.logo ? (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-muted/60 p-1">
            <img
              src={kit.logo.src}
              alt={key("logoAlt")}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        ) : (
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border"
            style={{
              backgroundColor: kit.colors.primary,
              color: kit.colors.onPrimary,
            }}
            aria-hidden
          >
            <StoreIcon className="size-4" />
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <Typography variant="subhead" weight="semibold" truncate>
            {kit.shopName?.trim() || key("title")}
          </Typography>
          <Typography variant="caption" tone="muted" truncate>
            {subtitle}
          </Typography>
        </div>
        <div className="flex shrink-0 items-center gap-1" aria-hidden>
          <span
            className="size-5 rounded-full border border-foreground/20"
            style={{ backgroundColor: kit.colors.primary }}
          />
          <span
            className="size-5 rounded-full border border-foreground/20"
            style={{ backgroundColor: kit.colors.accent }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-border/60 pt-2">
        <Button size="xs" variant="subtle" className="flex-1" onClick={onEditLook}>
          <PaletteIcon aria-hidden />
          {key("editLook")}
        </Button>
        <Button size="xs" variant="subtle" className="flex-1" onClick={onEditShop}>
          <StoreIcon aria-hidden />
          {key("tabs.shop")}
        </Button>
      </div>
    </div>
  );
}
