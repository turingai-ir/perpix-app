import { ArrowArcLeftIcon, ArrowArcRightIcon } from "@phosphor-icons/react";
import type { ComponentProps } from "react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { ExportButton } from "./export-button";
import { SaveStatus } from "./save-status";

interface EditorActionsProps {
  status: ComponentProps<typeof SaveStatus>["status"];
  onRetry: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  exportPercent: number | null;
  onExport: () => void;
  onCancelExport: () => void;
}

/** The editor's trailing header actions: save status, undo/redo, and export/share. */
export function EditorActions({
  status,
  onRetry,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  exportPercent,
  onExport,
  onCancelExport,
}: EditorActionsProps) {
  const { t } = useAppTranslate();
  return (
    <>
      <SaveStatus status={status} onRetry={onRetry} />
      <Button
        size="icon-sm"
        variant="ghost"
        shape="pill"
        aria-label={t("features.studio.editor.undo")}
        disabled={!canUndo}
        onClick={onUndo}
      >
        <ArrowArcLeftIcon aria-hidden className="rtl:-scale-x-100" />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        shape="pill"
        aria-label={t("features.studio.editor.redo")}
        disabled={!canRedo}
        onClick={onRedo}
      >
        <ArrowArcRightIcon aria-hidden className="rtl:-scale-x-100" />
      </Button>
      <ExportButton
        percent={exportPercent}
        onOpen={onExport}
        onCancel={onCancelExport}
      />
    </>
  );
}
