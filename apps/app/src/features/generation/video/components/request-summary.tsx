import { useId, useState } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "@animateicons/react/lucide";
import { MediaPreviewItem } from "@/features/generation/components/media-output/media-preview-item";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";

export function VideoRequestSummary({
  prompt,
  referenceImages,
}: {
  prompt: string;
  referenceImages: readonly string[];
}) {
  const { t } = useAppTranslate();
  const [expanded, setExpanded] = useState(false);
  const promptId = useId();
  const isLong = prompt.length > 280 || prompt.split("\n").length > 4;
  return (
    <div
      data-message-role="user"
      data-video-request-summary
      className="ms-auto flex w-fit max-w-[min(95%,42rem)] min-w-0 flex-col items-end gap-2"
    >
      {referenceImages.length > 0 ? (
        <div className="flex max-w-72 flex-wrap justify-end gap-2">
          {referenceImages.map((fileId, index) => (
            <div key={fileId} className="size-20 overflow-hidden rounded-2xl">
              <MediaPreviewItem
                fileId={fileId}
                fit="contain"
                index={index}
                type="image"
                compact
              />
            </div>
          ))}
        </div>
      ) : null}
      <div className="max-w-full rounded-2xl rounded-se-md border border-primary/10 bg-muted/75 px-4 py-3">
        <p
          id={promptId}
          dir="auto"
          className={`text-start text-sm leading-7 wrap-anywhere whitespace-pre-wrap sm:text-headline ${isLong && !expanded ? "line-clamp-4" : ""}`}
        >
          {prompt}
        </p>
        {isLong ? (
          <Button
            type="button"
            variant="ghost"
            className="mt-2 min-h-touch text-primary"
            aria-expanded={expanded}
            aria-controls={promptId}
            onClick={() => setExpanded(!expanded)}
          >
            {t(
              expanded
                ? "pages.generation.video.studio.collapsePrompt"
                : "pages.generation.video.studio.expandPrompt",
            )}
            {expanded ? (
              <ChevronUpIcon aria-hidden="true" />
            ) : (
              <ChevronDownIcon aria-hidden="true" />
            )}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
