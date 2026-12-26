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
    <div className="flex flex-col gap-3">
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
            className="min-w-0 rounded-control border border-border bg-card/60 p-3"
          >
            <strong className="text-footnote font-semibold">
              {t("pages.generation.image.compare.item", { index: index + 1 })}
            </strong>
            <p className="mt-1 line-clamp-2 text-footnote leading-relaxed text-muted-foreground">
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
  disabled,
  items,
  onClear,
  onRemove,
}: {
  disabled?: boolean;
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
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((item, index) => (
        <article
          key={item.fileId}
          className="relative min-w-0 overflow-hidden rounded-card border border-border bg-card/60 [&>div:first-of-type]:rounded-none [&>div:first-of-type]:border-0"
        >
          <Button
            type="button"
            size="icon-sm"
            variant="tinted"
            className="absolute end-2 top-2 z-3 shadow-overlay"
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
          <div className="p-3">
            <strong className="text-footnote font-semibold">
              {t("pages.generation.image.compare.item", {
                index: index + 1,
              })}
            </strong>
            <p className="mt-1 line-clamp-2 text-footnote leading-relaxed text-muted-foreground">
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
      <aside
        className="glass-flat mx-auto mb-2 grid min-h-14 w-[calc(100%-1rem)] animate-card-arrival grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-3 rounded-card border border-border p-3 shadow-raised motion-reduce:animate-none contrast-more:border-foreground/30 sm:flex sm:items-center sm:gap-2 sm:p-2"
        aria-live="polite"
      >
        <IconWell tone="primary">
          <Columns2Icon aria-hidden="true" />
        </IconWell>
        <div className="min-w-0 flex-1 py-1 sm:py-0 [&_span]:mt-1 [&_span]:block [&_span]:text-footnote [&_span]:leading-relaxed [&_span]:text-muted-foreground [&_strong]:block [&_strong]:text-subhead [&_strong]:leading-snug sm:[&_strong]:text-footnote">
          <strong>
            {t("pages.generation.image.compare.selection", {
              count: items.length,
            })}
          </strong>
          <span>
            {items.length < 2
              ? t("pages.generation.image.compare.minimum")
              : t("pages.generation.image.compare.ready")}
          </span>
        </div>
        <div className="col-span-full grid w-full grid-cols-[minmax(0,1fr)_2.75rem] gap-2 rounded-control border border-border bg-foreground/3 p-1 sm:flex sm:w-auto sm:flex-none sm:items-center sm:border-0 sm:bg-transparent sm:p-0 [&>button]:min-h-touch [&>button]:w-full sm:[&>button]:w-auto">
          <Button
            variant="tinted"
            type="button"
            size="sm"
            disabled={disabled || items.length < 2}
            onClick={() => setOpen(true)}
          >
            {t("pages.generation.image.compare.open")}
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            disabled={disabled}
            aria-label={t("pages.generation.image.compare.clear")}
            onClick={onClear}
          >
            <Trash2Icon aria-hidden="true" />
          </Button>
        </div>
      </aside>
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent
          size="full"
          closeLabel={t("common.close")}
          className="w-[min(74rem,calc(100%-1.5rem))] overflow-auto sm:max-h-[min(88dvh,60rem)] sm:max-w-296"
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
