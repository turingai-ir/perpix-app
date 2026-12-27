import { useState } from "react";
import {
  CheckIcon,
  Columns2Icon,
  ImagePlusIcon,
  NotebookPenIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { MediaFrameActions } from "@perpix/ui/components/media-frame";
import { useAppTranslate } from "@/shared/hooks";
import type { SchemaAiTaskMessageResponse } from "@/shared/api";
import { MediaPreviewItem } from "../../components/media-output/media-preview-item";
import { mergeRequestConfig } from "../../model/retry-config";
import { AgainButton } from "../../studio/components/again-button";
import { useVideoInputSupport } from "../../studio/hooks/use-input-support";
import type { StudioPageState } from "../../studio/hooks/use-studio-page";
import type { ImageComparisonState } from "../hooks/use-image-comparison";

function parseAspectRatio(value: string) {
  const match = value.match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  const width = Number(match?.[1]);
  const height = Number(match?.[2]);
  return width > 0 && height > 0 ? width / height : 1;
}

/** Finished pictures and what to do with them next. */
export function ImageResultCard({
  images,
  imageIndexOffset = 0,
  message,
  requestMessage,
  nextSteps,
  resolveRequest,
  comparison,
  disabled,
}: {
  images: readonly string[];
  imageIndexOffset?: number;
  message: SchemaAiTaskMessageResponse;
  requestMessage?: SchemaAiTaskMessageResponse;
  nextSteps: StudioPageState["nextSteps"];
  resolveRequest: StudioPageState["resolveMessageRequest"];
  comparison: ImageComparisonState;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const canAnimate = useVideoInputSupport("IMAGE");
  const [missingIds, setMissingIds] = useState<ReadonlySet<string>>(new Set());
  const source = requestMessage ?? message;
  // Inputs may be stored on the request, the reply or both.
  const config = mergeRequestConfig(
    message.ai_model_config,
    requestMessage?.ai_model_config,
  );
  const aspectRatio = String(config.aspect_ratio ?? "1:1");
  const ratio = parseAspectRatio(aspectRatio);
  const { resolution } = config;
  const prompt = source.message ?? String(config.prompt ?? "");
  const isSingle = images.length === 1;

  const updateMissing = (fileId: string, missing: boolean) => {
    setMissingIds((current) => {
      if (current.has(fileId) === missing) return current;
      const next = new Set(current);
      if (missing) next.add(fileId);
      else next.delete(fileId);
      return next;
    });
  };

  const renderSteps = (fileId: string) => {
    const isMissing = missingIds.has(fileId);
    const isCompared = comparison.ids.has(fileId);
    // Several pictures carry their own buttons, over the picture they are about.
    const overPicture = <Variant extends string>(variant: Variant) =>
      isSingle ? variant : "clear";
    return (
      <>
        {canAnimate ? (
          <Button
            type="button"
            size="sm"
            variant={overPicture("tinted")}
            disabled={isMissing}
            onClick={() => nextSteps.animate(fileId, prompt)}
          >
            <VideoIcon aria-hidden="true" />
            {t("pages.generation.image.chat.animateToVideo")}
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          variant={overPicture("outline")}
          disabled={disabled || isMissing}
          onClick={() => nextSteps.useAsReference(fileId)}
        >
          <ImagePlusIcon aria-hidden="true" />
          {t("pages.generation.image.chat.useAsReference")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={overPicture("plain")}
          aria-pressed={isCompared}
          disabled={!isCompared && (isMissing || comparison.isFull)}
          onClick={() =>
            comparison.toggle({ aspectRatio, fileId, prompt, resolution })
          }
        >
          {isCompared ? (
            <CheckIcon aria-hidden="true" />
          ) : (
            <Columns2Icon aria-hidden="true" />
          )}
          {t(
            isCompared
              ? "pages.generation.image.compare.selected"
              : "pages.generation.image.compare.add",
          )}
        </Button>
      </>
    );
  };

  return (
    <article className="flex w-full max-w-3xl animate-message-arrival flex-col gap-group motion-reduce:animate-none">
      <header className="flex flex-wrap items-center gap-group">
        <h2 className="text-subhead font-semibold">
          {t("pages.generation.image.chat.result")}
        </h2>
        <Badge variant="outline">
          <bdi dir="ltr">{aspectRatio}</bdi>
        </Badge>
        {resolution ? (
          <Badge variant="outline">
            <bdi dir="ltr">{String(resolution)}</bdi>
          </Badge>
        ) : null}
      </header>
      <div className={isSingle ? "flex" : "grid gap-group sm:grid-cols-2"}>
        {images.map((fileId, index) => (
          <div
            key={fileId}
            className="relative w-full"
            // A tall picture stays whole on the screen, with its buttons under it.
            style={
              isSingle
                ? { maxWidth: `min(100%, calc(58dvh * ${ratio}))` }
                : undefined
            }
          >
            <MediaPreviewItem
              fileId={fileId}
              index={imageIndexOffset + index}
              type="image"
              aspectRatio={String(ratio)}
              alt={prompt || t("common.image")}
              showRetentionInfo
              onMissingChange={(missing) => updateMissing(fileId, missing)}
              onMissingAction={
                isSingle ? () => nextSteps.editRequest(source) : undefined
              }
              missingActionLabel={t("pages.generation.image.chat.editRequest")}
            />
            {isSingle ? null : (
              <MediaFrameActions>{renderSteps(fileId)}</MediaFrameActions>
            )}
          </div>
        ))}
      </div>
      <div
        role="group"
        aria-label={t("pages.generation.studio.next.label")}
        data-next-steps
        className="flex flex-wrap items-center gap-group"
      >
        {isSingle && images[0] ? renderSteps(images[0]) : null}
        {isSingle && images[0] && missingIds.has(images[0]) ? null : (
          <Button
            type="button"
            size="sm"
            variant="plain"
            disabled={disabled}
            onClick={() => nextSteps.editRequest(source)}
          >
            <NotebookPenIcon aria-hidden="true" />
            {t("pages.generation.image.chat.editRequest")}
          </Button>
        )}
        <AgainButton
          media="IMAGE"
          request={resolveRequest(source)}
          disabled={disabled}
          onConfirm={() => nextSteps.again(source)}
        />
      </div>
    </article>
  );
}
