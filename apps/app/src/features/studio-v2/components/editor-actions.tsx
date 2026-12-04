import {
  ArrowArcLeftIcon,
  ArrowArcRightIcon,
  FilmStripIcon,
} from "@phosphor-icons/react";
import type { ComponentProps, ReactNode } from "react";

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
  timelineOpen: boolean;
  onToggleTimeline: () => void;
  /** The link back to the list. */
  back: ReactNode;
}

/** The editor's header: save status, history, export and the timeline switch. */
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
  timelineOpen,
  onToggleTimeline,
  back,
}: EditorActionsProps) {
  const { t } = useAppTranslate();
  return (
    <>
      <SaveStatus status={status} onRetry={onRetry} />
      {/* Arrows point the way of time, which in RTL runs the other way: they are mirrored there. */}
      <Button
        size="icon-sm"
        variant="subtle"
        shape="pill"
        aria-label={t("features.studioV2.editor.undo")}
        disabled={!canUndo}
        onClick={onUndo}
      >
        <ArrowArcLeftIcon aria-hidden className="rtl:-scale-x-100" />
      </Button>
      <Button
        size="icon-sm"
        variant="subtle"
        shape="pill"
        aria-label={t("features.studioV2.editor.redo")}
        disabled={!canRedo}
        onClick={onRedo}
      >
        <ArrowArcRightIcon aria-hidden className="rtl:-scale-x-100" />
      </Button>
      <ExportButton
        percent={exportPercent}
        onStart={onExport}
        onCancel={onCancelExport}
      />
      <Button
        size="icon-sm"
        variant={timelineOpen ? "tinted" : "subtle"}
        shape="pill"
        aria-pressed={timelineOpen}
        aria-label={t("features.studioV2.timeline.toggle")}
        onClick={onToggleTimeline}
      >
        <FilmStripIcon aria-hidden />
      </Button>
      {back}
    </>
  );
}
