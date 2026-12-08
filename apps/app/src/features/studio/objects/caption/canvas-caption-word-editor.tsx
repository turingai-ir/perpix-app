import { useEffect, useRef, useState } from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";

interface CanvasCaptionWordEditorProps {
  initialText: string;
  box: { x: number; y: number; width: number; height: number };
  fontSize: number;
  scale: number;
  paperWidth: number;
  paperHeight: number;
  onCommit: (text: string) => void;
  onCancel: () => void;
}

/**
 * Compact inline word editor anchored directly over a tapped caption word on the video canvas,
 * letting the user fix any recognized word in place without opening a modal.
 */
export function CanvasCaptionWordEditor({
  initialText,
  box,
  fontSize,
  scale,
  paperWidth,
  paperHeight,
  onCommit,
  onCancel,
}: CanvasCaptionWordEditorProps) {
  const { t } = useAppTranslate();
  const [draft, setDraft] = useState(initialText);
  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    input.select();
  }, []);

  const finish = (commit: boolean) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (commit) onCommit(draft);
    else onCancel();
  };

  const centerX = (box.x + box.width / 2) * scale;
  const centerY = (box.y + box.height / 2) * scale;
  const minWidth = Math.max(box.width * scale + 56, 140);
  const clampedLeft = Math.min(
    Math.max(centerX, minWidth / 2 + 8),
    Math.max(minWidth / 2 + 8, paperWidth - minWidth / 2 - 8),
  );
  const clampedTop = Math.min(
    Math.max(centerY, 28),
    Math.max(28, paperHeight - 28),
  );
  const displayFontSize = Math.min(Math.max(fontSize * scale * 0.72, 16), 24);

  return (
    <div
      data-testid="canvas-caption-word-editor"
      className="pointer-events-auto absolute z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-panel border border-primary bg-background/95 px-2.5 py-1.5 shadow-popover backdrop-blur-md"
      style={{
        left: clampedLeft,
        top: clampedTop,
        minWidth,
      }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <input
        ref={inputRef}
        type="text"
        dir="auto"
        aria-label={t("features.studio.caption.editWord")}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => finish(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            finish(false);
          } else if (event.key === "Enter") {
            event.preventDefault();
            finish(true);
          }
        }}
        className="min-w-0 flex-1 bg-transparent text-center font-medium text-foreground outline-none"
        style={{ fontSize: displayFontSize }}
      />
      <Button
        type="button"
        size="icon-sm"
        variant="tinted"
        shape="pill"
        aria-label={t("features.studio.editor.saveText")}
        disabled={draft.trim().length === 0}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => finish(true)}
      >
        <CheckIcon aria-hidden />
      </Button>
    </div>
  );
}
