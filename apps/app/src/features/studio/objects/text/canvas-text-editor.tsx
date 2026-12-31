import { useEffect, useRef, useState } from "react";
import { CheckIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { textDirection } from "@perpix/caption-renderer";
import { useAppTranslate } from "@/shared/hooks";
import { sideOf } from "./align";
import { FONT_NAME, LINE_HEIGHT, sideInset } from "./text-layout";
import { heightFor, type TextObject } from "./text-model";

interface CanvasTextEditorProps {
  object: TextObject;
  scale: number;
  canvasHeight: number;
  onCommit: (text: string) => void;
  onCancel: () => void;
}

/**
 * Inline text editor overlaid directly at the selected TextObject's canvas coordinates so the
 * user types on top of the video instead of in a separate modal dialog.
 */
export function CanvasTextEditor({
  object,
  scale,
  canvasHeight,
  onCommit,
  onCancel,
}: CanvasTextEditorProps) {
  const { t } = useAppTranslate();
  const [draft, setDraft] = useState(object.text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    const end = el.value.length;
    el.setSelectionRange(end, end);
  }, []);

  const finish = (commit: boolean) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (commit) onCommit(draft);
    else onCancel();
  };

  const liveHeight = heightFor(
    draft.length > 0 ? draft : " ",
    object.fontSize,
    object.width,
    object.weight,
    object.fontFamily,
  );
  const inset = sideInset(object.fontSize) * scale;
  // Set outright, not `auto`: that gives each line its own direction, which the canvas does not.
  const direction = draft.trim() ? textDirection(draft) : undefined;
  const textAlign = sideOf(object, direction !== "ltr");
  const placeControlsAbove = object.y > canvasHeight * 0.72;

  return (
    <div
      data-testid="canvas-text-editor"
      className="pointer-events-auto absolute z-20"
      style={{
        left: object.x * scale,
        top: object.y * scale,
        width: object.width * scale,
        transform: `translate(-50%, -50%) rotate(${object.rotation}deg)`,
      }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <textarea
        ref={textareaRef}
        dir={direction}
        aria-label={t("features.studio.editor.textLabel")}
        placeholder={t("features.studio.editor.textPlaceholder")}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => finish(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            finish(false);
          } else if (
            event.key === "Enter" &&
            (event.metaKey || event.ctrlKey)
          ) {
            event.preventDefault();
            finish(true);
          }
        }}
        className="block w-full resize-none overflow-hidden bg-transparent p-0 outline-2 outline-primary outline-solid focus-visible:ring-0"
        style={{
          height: liveHeight * scale,
          fontFamily: object.fontFamily
            ? `"${object.fontFamily}", system-ui, sans-serif`
            : `${FONT_NAME}, system-ui, sans-serif`,
          fontSize: object.fontSize * scale,
          fontWeight: object.weight ?? 400,
          lineHeight: LINE_HEIGHT,
          color: object.color,
          // As it is painted: the outline behind the letters.
          WebkitTextStroke: object.strokeWidth
            ? `${object.strokeWidth * 2 * scale}px ${object.strokeColor ?? "#000000"}`
            : undefined,
          paintOrder: "stroke fill",
          textAlign,
          paddingInline: inset,
          backgroundColor: object.highlight ?? "transparent",
          borderRadius: object.highlight
            ? object.fontSize * 0.25 * scale
            : undefined,
        }}
      />
      <div
        className={
          placeControlsAbove
            ? "absolute inset-x-0 bottom-full mb-2 flex justify-center"
            : "absolute inset-x-0 top-full mt-2 flex justify-center"
        }
      >
        <Button
          type="button"
          size="sm"
          variant="tinted"
          shape="pill"
          disabled={draft.trim().length === 0}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => finish(true)}
        >
          <CheckIcon aria-hidden />
          {t("features.studio.editor.saveText")}
        </Button>
      </div>
    </div>
  );
}
