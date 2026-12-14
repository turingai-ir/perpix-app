import { useState } from "react";
import { PaletteIcon, NotebookPenIcon } from "@animateicons/react/lucide";

import { ToolbarGroup } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import { BehindSubjectAction } from "../../components/behind-subject-action";
import { DockAction } from "../../components/dock-action";
import type { PropertiesProps } from "../base";
import { CaptionStylePanel } from "./caption-style-panel";
import { canRestore, editedWords, restoredWords } from "./caption-edits";
import { CaptionEditPanel } from "./caption-edit-panel";
import type { CaptionObject } from "./caption-model";

/**
 * Direct one-tap caption controls for editing words and picking style: since captions are the
 * product's core workflow, both actions sit directly in the bottom dock instead of a submenu.
 */
export function CaptionProperties({
  object,
  canvas,
  objects,
  onChange,
}: PropertiesProps<CaptionObject>) {
  const { t } = useAppTranslate();
  const [editing, setEditing] = useState(false);
  const [styling, setStyling] = useState(false);

  return (
    <ToolbarGroup aria-label={t("features.studio.caption.label")}>
      <DockAction
        variant="tinted"
        icon={<NotebookPenIcon aria-hidden />}
        label={t("features.studio.caption.editShort")}
        aria-label={t("features.studio.caption.edit")}
        onClick={() => setEditing(true)}
      />
      <DockAction
        variant="tinted"
        icon={<PaletteIcon aria-hidden />}
        label={t("features.studio.caption.style")}
        aria-label={t("features.studio.caption.style")}
        onClick={() => setStyling(true)}
      />
      <BehindSubjectAction
        object={object}
        objects={objects}
        onChange={onChange}
      />
      <CaptionStylePanel
        open={styling}
        onOpenChange={setStyling}
        object={object}
        canvas={canvas}
        videoId={objects.find((candidate) => candidate.kind === "video")?.id}
        onEditWords={() => {
          setStyling(false);
          setEditing(true);
        }}
        onChange={onChange}
      />
      <CaptionEditPanel
        open={editing}
        onOpenChange={setEditing}
        words={object.words}
        highlight={object.highlight}
        onChange={(words) => onChange(editedWords(object, words))}
        onRestore={
          canRestore(object) ? () => onChange(restoredWords(object)) : undefined
        }
      />
    </ToolbarGroup>
  );
}
