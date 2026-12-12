import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";

export function ChatMessage({
  message,
  showCopy,
}: {
  message: string;
  showCopy: boolean;
}) {
  const { t } = useAppTranslate();
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(resetTimerRef.current), []);

  const copyMessage = async () => {
    await navigator.clipboard.writeText(message);
    setCopied(true);
    clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="w-full rounded-xl bg-accent px-3 py-2.5 leading-7 wrap-anywhere">
        {message}
      </div>
      {showCopy ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          aria-label={t(
            copied
              ? "pages.generation.image.chat.promptCopied"
              : "pages.generation.image.chat.copyPrompt",
          )}
          onClick={() => void copyMessage()}
        >
          {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
        </Button>
      ) : null}
    </div>
  );
}
