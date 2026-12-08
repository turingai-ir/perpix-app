import { useState } from "react";
import { PaletteIcon, PencilSimpleIcon } from "@phosphor-icons/react";

import { ToolbarGroup } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import { DockAction } from "../../components/dock-action";
import type { PropertiesProps } from "../base";
import { TextAppearancePanel } from "./text-appearance-panel";
import type { TextObject } from "./text-model";

/** A text's own controls: inline canvas editing and opening its consolidated appearance sheet. */
export function TextProperties({
  object,
  onChange,
  onEdit,
}: PropertiesProps<TextObject>) {
  const { t } = useAppTranslate();
  const [styling, setStyling] = useState(false);

  return (
    <>
      <ToolbarGroup aria-label={t("features.studio.editor.textLabel")}>
        <DockAction
          icon={<PencilSimpleIcon aria-hidden />}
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
