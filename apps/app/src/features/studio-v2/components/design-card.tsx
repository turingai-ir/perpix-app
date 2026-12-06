import { DotsThreeVerticalIcon, TrashIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Card, CardMedia } from "@perpix/ui/components/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@perpix/ui/components/dropdown-menu";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { DesignSummary } from "../model/design";
import { formatSize } from "../model/design-sizes";
import type { ThumbnailView } from "../hooks/use-design-thumbnails";
import { SizeThumb } from "./size-thumb";

interface DesignCardProps {
  design: DesignSummary;
  /** The picture this device has of the design, if any. */
  thumbnail?: ThumbnailView;
  onOpen: (design: DesignSummary) => void;
  onDelete: (design: DesignSummary) => void;
}

/**
 * A design in the list. On a phone it is a full-width row (thumbnail, title, size); from a tablet up it is a
 * tile. The whole card opens the design; the menu is the only other control, so there is no nested button.
 */
export function DesignCard({
  design,
  thumbnail,
  onOpen,
  onDelete,
}: DesignCardProps) {
  const { t } = useAppTranslate();
  const menuLabel = t("features.studioV2.list.menuLabel", {
    title: design.title,
  });

  return (
    <Card render={<li />} padding="none" className="relative">
      <button
        type="button"
        onClick={() => onOpen(design)}
        aria-label={t("features.studioV2.list.open", { title: design.title })}
        className="flex w-full pressable items-center gap-block rounded-card p-inset-sm pe-14 text-start focus-ring md:flex-col md:items-stretch md:gap-group md:pe-inset-sm"
      >
        <CardMedia className="flex size-16 shrink-0 items-center justify-center md:aspect-4/3 md:size-auto">
          {thumbnail ? (
            <span className="flex size-full items-center justify-center">
              <span
                className="overflow-hidden rounded-sm shadow-raised"
                style={{
                  aspectRatio: `${design.width} / ${design.height}`,
                  [design.width >= design.height ? "width" : "height"]: "100%",
                  maxHeight: "100%",
                  maxWidth: "100%",
                  background: thumbnail.background,
                }}
              >
                <img
                  src={thumbnail.url}
                  alt=""
                  className="size-full object-cover"
                />
              </span>
            </span>
          ) : (
            <SizeThumb
              width={design.width}
              height={design.height}
              className="size-8 md:size-20"
            />
          )}
        </CardMedia>
        <span className="flex min-w-0 flex-1 flex-col md:px-1 md:pe-10">
          <Typography
            render={<span />}
            variant="subhead"
            weight="medium"
            truncate
          >
            {design.title}
          </Typography>
          <Typography render={<span />} variant="footnote" tone="muted" numeric>
            {formatSize(design.width, design.height)}
          </Typography>
        </span>
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="plain"
              size="icon-sm"
              shape="pill"
              aria-label={menuLabel}
              className="absolute end-2 top-1/2 -translate-y-1/2 md:top-auto md:bottom-2 md:translate-y-0"
            />
          }
        >
          <DotsThreeVerticalIcon weight="bold" className="size-5" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            variant="destructive"
            onClick={() => onDelete(design)}
          >
            <TrashIcon aria-hidden />
            {t("features.studioV2.list.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Card>
  );
}
