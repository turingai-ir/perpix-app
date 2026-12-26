import { useState } from "react";
import {
  CheckIcon,
  Columns2Icon,
  ImagePlusIcon,
  NotebookPenIcon,
  RotateCcwIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { MediaPreviewItem } from "@/features/generation/components/media-output/media-preview-item";
import { Button } from "@perpix/ui/components/button";
import { cn } from "@/shared/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import type { SchemaAiTaskMessageResponse } from "@/shared/api";
import { RegenerateImageDialog } from "./regenerate-dialog";
import { ResultSpecRobot } from "./result-spec-robot";
import type { ImageComparisonItem } from "./image-comparison.types";
import { mergeRequestConfig } from "../../model/retry-config";

const ACTION_BASE_CLASS =
  "min-h-touch rounded-full transition-[color,background-color,transform] duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";
const OVERLAY_ACTION_CLASS = `${ACTION_BASE_CLASS} absolute end-2.5 shadow-overlay`;
const SECONDARY_ACTION_CLASS = `${ACTION_BASE_CLASS} px-3.5 text-muted-foreground hover-capable:hover:text-foreground`;

function parseAspectRatio(value: unknown) {
  const match = String(value ?? "").match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  const width = Number(match?.[1]);
  const height = Number(match?.[2]);
  return width > 0 && height > 0
    ? { css: `${width} / ${height}`, value: width / height }
    : { css: "1 / 1", value: 1 };
}

export function ImageResultCard({
  images,
  imageIndexOffset = 0,
  message,
  requestMessage,
  onUseAsReference,
  onAnimateToVideo,
  onEditRequest,
  onRegenerate,
  comparedImageIds,
  comparisonLimitReached,
  onToggleComparison,
  disabled,
}: {
  images: string[];
  imageIndexOffset?: number;
  message: SchemaAiTaskMessageResponse;
  requestMessage?: SchemaAiTaskMessageResponse;
  onUseAsReference?: (fileId: string) => void;
  onAnimateToVideo?: (fileId: string, prompt?: string) => void;
  onEditRequest?: (message: SchemaAiTaskMessageResponse) => void;
  onRegenerate?: (message: SchemaAiTaskMessageResponse) => void;
  comparedImageIds?: ReadonlySet<string>;
  comparisonLimitReached?: boolean;
  onToggleComparison?: (item: ImageComparisonItem) => void;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [missingIds, setMissingIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const source = requestMessage ?? message;
  // Inputs may be stored on the request, the reply or both.
  const requestConfig = mergeRequestConfig(
    message.ai_model_config,
    requestMessage?.ai_model_config,
  );
  const ratio = String(requestConfig.aspect_ratio ?? "1:1");
  const parsedRatio = parseAspectRatio(ratio);
  const resolution = requestConfig.resolution;
  const prompt = source.message ?? String(requestConfig.prompt ?? "");

  const getComparisonItem = (fileId: string): ImageComparisonItem => ({
    aspectRatio: ratio,
    fileId,
    prompt,
    resolution,
  });
  const updateMissing = (fileId: string, missing: boolean) => {
    setMissingIds((current) => {
      if (current.has(fileId) === missing) return current;
      const next = new Set(current);
      if (missing) next.add(fileId);
      else next.delete(fileId);
      return next;
    });
  };
  return (
    <article className="relative isolate ms-0 me-auto mb-0 w-full max-w-3xl origin-[50%_20%] animate-message-arrival motion-reduce:animate-none">
      <header
        className="mb-3 flex min-h-13 w-full flex-wrap items-center justify-between gap-2.5"
        dir="rtl"
      >
        <span
          className="flex min-w-0 items-center gap-2.5 text-sm font-bold"
          dir="rtl"
        >
          <span className="aspect-square w-8 flex-none overflow-hidden rounded-md border border-[color-mix(in_srgb,var(--border)_75%,var(--primary)_25%)] bg-night">
            <img
              src="/android-chrome-512x512.png"
              alt=""
              className="size-full object-contain"
              aria-hidden="true"
            />
          </span>
          <span>{t("pages.generation.image.chat.result")}</span>
        </span>
        <ResultSpecRobot ratio={ratio} resolution={resolution} />
      </header>
      <div
        className={
          images.length > 1
            ? "grid grid-cols-2 gap-3 ps-10.5 max-sm:grid-cols-1 max-sm:ps-0"
            : "flex justify-start"
        }
        dir={images.length > 1 ? undefined : "ltr"}
      >
        {images.map((fileId, index) => (
          <div
            key={fileId}
            className="relative w-full overflow-hidden rounded-2xl shadow-modal max-sm:max-w-full! max-sm:rounded-lg [&>div]:rounded-2xl [&>div]:border-foreground/9 [&>div]:bg-night"
            style={
              images.length === 1
                ? {
                    maxWidth: `min(100%, calc(58dvh * ${parsedRatio.value}))`,
                  }
                : undefined
            }
          >
            <MediaPreviewItem
              fileId={fileId}
              index={imageIndexOffset + index}
              type="image"
              aspectRatio={parsedRatio.css}
              alt={prompt || t("common.image")}
              showRetentionInfo
              onMissingChange={(missing) => updateMissing(fileId, missing)}
              onMissingAction={
                images.length === 1 && onEditRequest
                  ? () => onEditRequest(source)
                  : undefined
              }
              missingActionLabel={t("pages.generation.image.chat.editRequest")}
            />
            {onToggleComparison && images.length > 1 ? (
              <Button
                type="button"
                size="sm"
                variant="clear"
                aria-pressed={comparedImageIds?.has(fileId) ?? false}
                disabled={
                  disabled ||
                  (missingIds.has(fileId) && !comparedImageIds?.has(fileId)) ||
                  (comparisonLimitReached && !comparedImageIds?.has(fileId))
                }
                className={cn(OVERLAY_ACTION_CLASS, "top-2.5")}
                onClick={() => onToggleComparison(getComparisonItem(fileId))}
              >
                {comparedImageIds?.has(fileId) ? (
                  <CheckIcon aria-hidden="true" />
                ) : (
                  <Columns2Icon aria-hidden="true" />
                )}
                {t(
                  comparedImageIds?.has(fileId)
                    ? "pages.generation.image.compare.selected"
                    : "pages.generation.image.compare.add",
                )}
              </Button>
            ) : null}
            {(onUseAsReference || onAnimateToVideo) && images.length > 1 ? (
              <div className="absolute inset-x-2 bottom-2 flex flex-wrap items-center justify-end gap-2">
                {onUseAsReference ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="clear"
                    disabled={disabled || missingIds.has(fileId)}
                    className={cn(ACTION_BASE_CLASS, "shadow-overlay")}
                    onClick={() => onUseAsReference(fileId)}
                  >
                    <ImagePlusIcon aria-hidden="true" />
                    {t("pages.generation.image.chat.useAsReference")}
                  </Button>
                ) : null}
                {onAnimateToVideo ? (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="clear"
                    disabled={disabled || missingIds.has(fileId)}
                    aria-label={t("pages.generation.image.chat.animateToVideo")}
                    className={cn(ACTION_BASE_CLASS, "shadow-overlay")}
                    onClick={() => onAnimateToVideo(fileId, prompt)}
                  >
                    <VideoIcon aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <footer className="ms-0 me-auto mt-2 flex flex-wrap items-center gap-2 max-sm:ms-0">
        {onUseAsReference && images[0] && images.length === 1 ? (
          <Button
            type="button"
            variant="glass"
            disabled={disabled || missingIds.has(images[0])}
            className={cn(ACTION_BASE_CLASS, "px-3")}
            onClick={() => onUseAsReference(images[0])}
          >
            <ImagePlusIcon aria-hidden="true" />
            {t("pages.generation.image.chat.useAsReference")}
          </Button>
        ) : null}
        {onAnimateToVideo && images[0] && images.length === 1 ? (
          <Button
            type="button"
            variant="outline"
            disabled={disabled || missingIds.has(images[0])}
            className={cn(ACTION_BASE_CLASS, "px-3")}
            onClick={() => onAnimateToVideo(images[0], prompt)}
          >
            <VideoIcon aria-hidden="true" />
            {t("pages.generation.image.chat.animateToVideo")}
          </Button>
        ) : null}
        {onToggleComparison && images[0] && images.length === 1 ? (
          <Button
            type="button"
            variant="ghost"
            aria-pressed={comparedImageIds?.has(images[0]) ?? false}
            disabled={
              disabled ||
              (missingIds.has(images[0]) &&
                !comparedImageIds?.has(images[0])) ||
              (comparisonLimitReached && !comparedImageIds?.has(images[0]))
            }
            className={SECONDARY_ACTION_CLASS}
            onClick={() => onToggleComparison(getComparisonItem(images[0]))}
          >
            {comparedImageIds?.has(images[0]) ? (
              <CheckIcon aria-hidden="true" />
            ) : (
              <Columns2Icon aria-hidden="true" />
            )}
            {t(
              comparedImageIds?.has(images[0])
                ? "pages.generation.image.compare.selected"
                : "pages.generation.image.compare.add",
            )}
          </Button>
        ) : null}
        {onEditRequest &&
          !(images.length === 1 && missingIds.has(images[0])) && (
            <Button
              type="button"
              variant="ghost"
              disabled={disabled}
              className={SECONDARY_ACTION_CLASS}
              onClick={() => onEditRequest(source)}
            >
              <NotebookPenIcon aria-hidden="true" />
              {t("pages.generation.image.chat.editRequest")}
            </Button>
          )}
        {onRegenerate && (
          <Button
            type="button"
            variant="ghost"
            disabled={disabled}
            className={SECONDARY_ACTION_CLASS}
            onClick={() => setConfirmOpen(true)}
          >
            <RotateCcwIcon aria-hidden="true" />
            {t("pages.generation.image.chat.regenerate")}
          </Button>
        )}
      </footer>
      <RegenerateImageDialog
        open={confirmOpen}
        disabled={disabled}
        onOpenChange={setConfirmOpen}
        onConfirm={() => {
          setConfirmOpen(false);
          onRegenerate?.(source);
        }}
      />
    </article>
  );
}
