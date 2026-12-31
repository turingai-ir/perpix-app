import { useState } from "react";
import { PaletteIcon, PencilIcon } from "@animateicons/react/lucide";

import { ToolbarGroup } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import { BehindSubjectAction } from "../../components/behind-subject-action";
import { DockAction } from "../../components/dock-action";
import type { PropertiesProps } from "../base";
import { TextAppearancePanel } from "./text-appearance-panel";
import type { TextObject } from "./text-model";

/** A text's own controls: inline canvas editing and opening its consolidated appearance sheet. */
export function TextProperties({
  object,
  objects,
  onChange,
  onEdit,
}: PropertiesProps<TextObject>) {
  const { t } = useAppTranslate();
  const [styling, setStyling] = useState(false);

  return (
    <>
      <ToolbarGroup aria-label={t("features.studio.editor.textLabel")}>
        <DockAction
          icon={<PencilIcon aria-hidden />}
          label={t("features.studio.editor.editShort")}
          aria-label={t("features.studio.editor.editText")}
          onClick={() => onEdit?.()}
        />
        <DockAction
          icon={<PaletteIcon aria-hidden />}
          label={t("features.studio.dock.appearance")}
          aria-label={t("features.studio.textAppearance.title")}
          onClick={() => setStyling(true)}
        />
        <BehindSubjectAction
          object={object}
          objects={objects}
          onChange={onChange}
        />
      </ToolbarGroup>
      <TextAppearancePanel
        open={styling}
        onOpenChange={setStyling}
        object={object}
        onChange={onChange}
      />
    </>
  );
}
