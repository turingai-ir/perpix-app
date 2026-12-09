import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CaretLeftIcon, CaretRightIcon, CheckIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";

interface CanvasCaptionWordEditorProps {
  initialText: string;
  box: { x: number; y: number; width: number; height: number };
  fontSize: number;
  scale: number;
  paperWidth: number;
  paperHeight: number;
  canPrev?: boolean;
  canNext?: boolean;
  onStep?: (delta: -1 | 1, draft: string) => void;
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
  canPrev = false,
  canNext = false,
  onStep,
  onCommit,
  onCancel,
}: CanvasCaptionWordEditorProps) {
  const { t } = useAppTranslate();
  const { md } = useViewportBreakpoint();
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

  const editor = (
    <div
      data-testid="canvas-caption-word-editor"
      className={
        md
          ? "pointer-events-auto absolute z-30 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-panel border border-primary bg-background/95 px-2.5 py-1.5 shadow-popover backdrop-blur-md"
          : "pointer-events-auto fixed inset-x-0 bottom-[var(--kb-inset,0px)] z-50 flex items-center gap-2 border-t border-primary/40 bg-background px-inset py-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] shadow-popover"
      }
      style={md ? { left: clampedLeft, top: clampedTop, minWidth } : undefined}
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
          } else if (event.key === "Tab" && onStep) {
            const delta = event.shiftKey ? -1 : 1;
            if ((delta === -1 && canPrev) || (delta === 1 && canNext)) {
              event.preventDefault();
              finishedRef.current = true;
              onStep(delta, draft);
            }
          }
        }}
        className="min-w-0 flex-1 bg-transparent text-center font-medium text-foreground outline-none max-md:rounded-control max-md:bg-muted max-md:px-3 max-md:py-2 max-md:text-base"
        style={{ fontSize: md ? displayFontSize : undefined }}
      />
      {onStep && (canPrev || canNext) ? (
        <div className="flex shrink-0 items-center gap-0.5" dir="ltr">
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            shape="pill"
            aria-label={t("features.studio.caption.prevWord")}
            disabled={!canPrev}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              finishedRef.current = true;
              onStep(-1, draft);
            }}
          >
            <CaretLeftIcon aria-hidden />
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            shape="pill"
            aria-label={t("features.studio.caption.nextWord")}
            disabled={!canNext}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              finishedRef.current = true;
              onStep(1, draft);
            }}
          >
            <CaretRightIcon aria-hidden />
          </Button>
        </div>
      ) : null}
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

  return md ? editor : createPortal(editor, document.body);
}
