import { useId, useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CopyIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { useCopied } from "@/features/generation/hooks/use-copied";
import { MediaPreviewItem } from "../../components/media-output/media-preview-item";

const LONG_PROMPT = 280;
const LONG_PROMPT_LINES = 4;

/** The user's side of the conversation, on the right as in every Persian chat: the references, and the words with a way to copy them. */
export function RequestSummary({
  prompt,
  referenceImages,
}: {
  prompt: string;
  referenceImages: readonly string[];
}) {
  const { t } = useAppTranslate();
  const [expanded, setExpanded] = useState(false);
  const { copied, copy } = useCopied();
  const promptId = useId();
  const isLong =
    prompt.length > LONG_PROMPT ||
    prompt.split("\n").length > LONG_PROMPT_LINES;

  return (
    <div
      data-message-role="user"
      data-request-summary
      className="me-auto flex w-fit max-w-[min(95%,42rem)] min-w-0 flex-col items-start gap-group"
    >
      {referenceImages.length > 0 ? (
        <div className="flex max-w-72 flex-wrap gap-group">
          {referenceImages.map((fileId, index) => (
            <div key={fileId} className="size-20">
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
      {prompt ? (
        <div className="flex max-w-full flex-col items-start gap-1 rounded-card bg-muted p-inset-sm">
          <p
            id={promptId}
            dir="auto"
            className={cn(
              "w-full text-start text-body wrap-anywhere whitespace-pre-wrap",
              isLong && !expanded && "line-clamp-4",
            )}
          >
            {prompt}
          </p>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="plain"
              size="icon-sm"
              aria-label={t(
                copied
                  ? "pages.generation.image.chat.promptCopied"
                  : "pages.generation.image.chat.copyPrompt",
              )}
              onClick={() => void copy(prompt)}
            >
              {copied ? (
                <CheckIcon aria-hidden="true" />
              ) : (
                <CopyIcon aria-hidden="true" />
              )}
            </Button>
            {isLong ? (
              <Button
                type="button"
                variant="plain"
                size="sm"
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
      ) : null}
    </div>
  );
}
