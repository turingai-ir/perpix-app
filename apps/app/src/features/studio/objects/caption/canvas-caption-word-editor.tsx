import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon } from "@animateicons/react/lucide";

import type { CaptionWord } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import type { CaptionHighlight } from "./caption-model";
import { editPageWords, type EmojiPicks } from "./caption-words";
import { overlayWords } from "./highlight/overlay";
import { PageEmojiPicker } from "./page-emoji-picker";

interface CanvasCaptionWordEditorProps {
  initialText: string;
  /** The words of the page being edited, as they are now. */
  words: readonly CaptionWord[];
  highlight?: CaptionHighlight;
  box: { x: number; y: number; width: number; height: number };
  fontSize: number;
  scale: number;
  paperWidth: number;
  paperHeight: number;
  onCommit: (text: string, emojis: EmojiPicks) => void;
  onCancel: () => void;
}

/**
 * Compact inline editor anchored directly over the active caption on the video canvas,
 * letting the user edit the displayed caption text in place without opening a sheet.
 */
export function CanvasCaptionWordEditor({
  initialText,
  words,
  highlight,
  box,
  fontSize,
  scale,
  paperWidth,
  paperHeight,
  onCommit,
  onCancel,
}: CanvasCaptionWordEditorProps) {
  const { t } = useAppTranslate();
  const { md } = useViewportBreakpoint();
  const [draft, setDraft] = useState(initialText);
  const [emojis, setEmojis] = useState<EmojiPicks>({});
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
    if (commit) onCommit(draft, emojis);
    else onCancel();
  };

  const centerX = (box.x + box.width / 2) * scale;
  const centerY = (box.y + box.height / 2) * scale;
  // Wide enough for the row of emojis under the text.
  const minWidth = Math.max(box.width * scale + 56, 260);
  const clampedLeft = Math.min(
    Math.max(centerX, minWidth / 2 + 8),
    Math.max(minWidth / 2 + 8, paperWidth - minWidth / 2 - 8),
  );
  const clampedTop = Math.min(
    Math.max(centerY, 28),
    Math.max(28, paperHeight - 28),
  );
  const preview = overlayWords(
    editPageWords(words, 0, words.length, draft, emojis),
    highlight,
  );
  const displayFontSize = Math.min(Math.max(fontSize * scale * 0.72, 16), 24);

  // The wrapper is not a control: it only watches the focus and Escape of the controls inside it.
  /* oxlint-disable jsx-a11y/no-static-element-interactions */
  const editor = (
    <div
      data-testid="canvas-caption-word-editor"
      className={
        md
          ? "pointer-events-auto absolute z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col gap-group rounded-panel border border-primary bg-background/95 px-2.5 py-1.5 shadow-popover backdrop-blur-md"
          : "pointer-events-auto fixed inset-x-0 bottom-[var(--kb-inset,0px)] z-50 flex flex-col gap-group border-t border-primary/40 bg-background px-inset py-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] shadow-popover"
      }
      style={
        md ? { left: clampedLeft, top: clampedTop, width: minWidth } : undefined
      }
      onPointerDown={(event) => event.stopPropagation()}
      // A press on a button must not take the focus from the text, which would close the editor.
      onMouseDown={(event) => {
        if (event.target !== inputRef.current) event.preventDefault();
      }}
      // Saved when the focus leaves the whole editor, so the keyboard can reach the emojis.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) finish(true);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          finish(false);
        }
      }}
    >
      <div className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          type="text"
          dir="auto"
          aria-label={t("features.studio.caption.editWord")}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              finish(true);
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-center font-medium text-foreground outline-none focus-visible:underline max-md:rounded-control max-md:bg-muted max-md:px-3 max-md:py-2 max-md:text-base"
          style={{ fontSize: md ? displayFontSize : undefined }}
        />
        <Button
          type="button"
          size="icon-sm"
          variant="tinted"
          shape="pill"
          aria-label={t("features.studio.editor.saveText")}
          disabled={draft.trim().length === 0}
          onClick={() => finish(true)}
        >
          <CheckIcon aria-hidden />
        </Button>
      </div>
      <PageEmojiPicker
        words={preview}
        onPick={(place, emoji) => {
          setEmojis({ ...emojis, [place]: emoji ?? "" });
          inputRef.current?.focus();
        }}
      />
    </div>
  );

  /* oxlint-enable jsx-a11y/no-static-element-interactions */

  return md ? editor : createPortal(editor, document.body);
}
