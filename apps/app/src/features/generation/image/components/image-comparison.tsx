import { useState, type ReactNode } from "react";
import {
  Columns2Icon,
  MoveHorizontalIcon,
  Trash2Icon,
  XIcon,
} from "@animateicons/react/lucide";

import { MediaPreviewItem } from "@/features/generation/components/media-output/media-preview-item";
import { useMediaPreview } from "@/features/generation/hooks/use-media-preview";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { CompareSlider } from "@perpix/ui/components/compare-slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { IconWell } from "@perpix/ui/components/icon-well";
import { Skeleton } from "@perpix/ui/components/skeleton";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { useAppTranslate } from "@/shared/hooks";
import type { ImageComparisonItem } from "./image-comparison.types";

type CompareViewMode = "slider" | "grid";

function formatResolution(value: unknown) {
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : "";
}

function TwoImageCompareSlider({
  first,
  second,
  fallback,
}: {
  first: ImageComparisonItem;
  second: ImageComparisonItem;
  fallback: ReactNode;
}) {
  const { t } = useAppTranslate();
  const firstPreview = useMediaPreview(first.fileId);
  const secondPreview = useMediaPreview(second.fileId);
  const aspectRatio = first.aspectRatio.replace(":", " / ");

  if (firstPreview.isPreviewLoading || secondPreview.isPreviewLoading) {
    return (
      <Skeleton
        className="mx-auto max-h-[min(65dvh,40rem)] w-full rounded-card"
        style={{ aspectRatio }}
      />
    );
  }

  if (
    firstPreview.isError ||
    secondPreview.isError ||
    !firstPreview.mediaUrl ||
    !secondPreview.mediaUrl
  ) {
    return <>{fallback}</>;
  }

  return (
    <div className="flex flex-col gap-block">
      <CompareSlider
        beforeSrc={firstPreview.mediaUrl}
        afterSrc={secondPreview.mediaUrl}
        beforeAlt={
          first.prompt || t("pages.generation.image.compare.item", { index: 1 })
        }
        afterAlt={
          second.prompt ||
          t("pages.generation.image.compare.item", { index: 2 })
        }
        beforeLabel={t("pages.generation.image.compare.item", { index: 1 })}
        afterLabel={t("pages.generation.image.compare.item", { index: 2 })}
        label={t("pages.generation.image.compare.sliderLabel")}
        aspectClassName="aspect-auto"
        className="mx-auto max-h-[min(65dvh,40rem)] w-full max-w-full rounded-card border border-border"
        style={{ aspectRatio }}
      />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {[first, second].map((item, index) => (
          <div
            key={item.fileId}
            className="min-w-0 rounded-control border border-border bg-card/60 p-inset-sm"
          >
            <strong className="text-footnote font-semibold">
              {t("pages.generation.image.compare.item", { index: index + 1 })}
            </strong>
            <p className="mt-1 line-clamp-2 text-footnote text-muted-foreground">
              {item.prompt}
            </p>
            <span
              className="mt-2 block text-end text-caption text-primary"
              dir="ltr"
            >
              {item.aspectRatio}
              {formatResolution(item.resolution)
                ? ` · ${formatResolution(item.resolution)}`
                : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ImageComparison({
  items,
  onClear,
  onRemove,
}: {
  items: readonly ImageComparisonItem[];
  onClear: () => void;
  onRemove: (fileId: string) => void;
}) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<CompareViewMode>("slider");
  const isOpen = open && items.length >= 2;
  const canUseSlider = items.length === 2;
  const activeMode: CompareViewMode = canUseSlider ? viewMode : "grid";

  const handleRemove = (fileId: string) => {
    if (items.length <= 2) setOpen(false);
    onRemove(fileId);
  };

  if (items.length === 0) return null;

  const gridContent = (
    <div className="grid grid-cols-1 gap-block sm:grid-cols-2">
      {items.map((item, index) => (
        <article
          key={item.fileId}
          className="relative min-w-0 overflow-hidden rounded-card border border-border bg-card/60"
        >
          <Button
            type="button"
            size="icon-sm"
            variant="clear"
            className="absolute end-2 top-2 z-3"
            aria-label={t("pages.generation.image.compare.remove")}
            onClick={() => handleRemove(item.fileId)}
          >
            <XIcon aria-hidden="true" />
          </Button>
          <MediaPreviewItem
            fileId={item.fileId}
            index={index}
            type="image"
            aspectRatio={item.aspectRatio.replace(":", " / ")}
            alt={item.prompt}
          />
          <div className="p-inset-sm">
            <strong className="text-footnote font-semibold">
              {t("pages.generation.image.compare.item", {
                index: index + 1,
              })}
            </strong>
            <p className="mt-1 line-clamp-2 text-footnote text-muted-foreground">
              {item.prompt}
            </p>
            <span
              className="mt-2 block text-end text-caption text-primary"
              dir="ltr"
            >
              {item.aspectRatio}
              {formatResolution(item.resolution)
                ? ` · ${formatResolution(item.resolution)}`
                : ""}
            </span>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <>
      <Card
        padding="sm"
        role="status"
        className="w-full animate-card-arrival flex-row flex-wrap items-center gap-group motion-reduce:animate-none"
      >
        <IconWell tone="primary" size="sm">
          <Columns2Icon aria-hidden="true" />
        </IconWell>
        <div className="min-w-0 flex-1 basis-40">
          <p className="text-footnote font-semibold">
            {t("pages.generation.image.compare.selection", {
              count: items.length,
            })}
          </p>
          <p className="text-caption text-muted-foreground">
            {items.length < 2
              ? t("pages.generation.image.compare.minimum")
              : t("pages.generation.image.compare.ready")}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="tinted"
            type="button"
            size="sm"
            disabled={items.length < 2}
            onClick={() => setOpen(true)}
          >
            {t("pages.generation.image.compare.open")}
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="plain"
            aria-label={t("pages.generation.image.compare.clear")}
            onClick={onClear}
          >
            <Trash2Icon aria-hidden="true" />
          </Button>
        </div>
      </Card>
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent
          size="full"
          closeLabel={t("common.close")}
          className="overflow-auto"
        >
          <DialogHeader className="gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <DialogTitle>
                {t("pages.generation.image.compare.title")}
              </DialogTitle>
              <DialogDescription>
                {t("pages.generation.image.compare.description")}
              </DialogDescription>
            </div>
            {canUseSlider ? (
              <ToggleGroup
                aria-label={t("pages.generation.image.compare.viewMode")}
                value={[activeMode]}
                onValueChange={(next) => {
                  const selected = next[0];
                  if (selected === "slider" || selected === "grid") {
                    setViewMode(selected);
                  }
                }}
                className="self-start sm:self-center"
              >
                <ToggleGroupItem value="slider" size="sm">
                  <MoveHorizontalIcon aria-hidden="true" />
                  {t("pages.generation.image.compare.modeSlider")}
                </ToggleGroupItem>
                <ToggleGroupItem value="grid" size="sm">
                  <Columns2Icon aria-hidden="true" />
                  {t("pages.generation.image.compare.modeGrid")}
                </ToggleGroupItem>
              </ToggleGroup>
            ) : null}
          </DialogHeader>
          {activeMode === "slider" && items[0] && items[1] ? (
            <TwoImageCompareSlider
              first={items[0]}
              second={items[1]}
              fallback={gridContent}
            />
          ) : (
            gridContent
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
