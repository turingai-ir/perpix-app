import { UndoIcon, RedoIcon } from "@animateicons/react/lucide";
import type { ComponentProps } from "react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import type { ExportProgress } from "../hooks/use-export-progress";
import { ExportButton } from "./export-button";
import { SaveStatus } from "./save-status";

interface EditorActionsProps {
  isEmpty: boolean;
  status: ComponentProps<typeof SaveStatus>["status"];
  onRetry: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  exportProgress: ExportProgress;
  onExport: () => void;
  onCancelExport: () => void;
}

/** The editor's trailing header actions: save status, undo/redo, and export/share. */
export function EditorActions({
  isEmpty,
  status,
  onRetry,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  exportProgress,
  onExport,
  onCancelExport,
}: EditorActionsProps) {
  const { t } = useAppTranslate();
  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-1.5 sm:flex-initial sm:justify-end sm:gap-2">
      <SaveStatus status={status} onRetry={onRetry} />
      <div className="flex items-center gap-0.5 rounded-full bg-foreground/[0.06] p-0.5 ring-1 ring-foreground/[0.08]">
        <Button
          size="icon-xs"
          variant="ghost"
          shape="pill"
          className="text-foreground/85 hover:text-foreground"
          aria-label={t("features.studio.editor.undo")}
          disabled={!canUndo}
          onClick={onUndo}
        >
          <UndoIcon aria-hidden className="rtl:-scale-x-100" />
        </Button>
        <Button
          size="icon-xs"
          variant="ghost"
          shape="pill"
          className="text-foreground/85 hover:text-foreground"
          aria-label={t("features.studio.editor.redo")}
          disabled={!canRedo}
          onClick={onRedo}
        >
          <RedoIcon aria-hidden className="rtl:-scale-x-100" />
        </Button>
      </div>
      <ExportButton
        isEmpty={isEmpty}
        progress={exportProgress}
        onOpen={onExport}
        onCancel={onCancelExport}
      />
    </div>
  );
}
