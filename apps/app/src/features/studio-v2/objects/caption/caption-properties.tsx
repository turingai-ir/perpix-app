import { useState } from "react";
import { PaletteIcon, PencilSimpleLineIcon } from "@phosphor-icons/react";

import { ToolbarButton, ToolbarGroup } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import type { PropertiesProps } from "../base";
import { CaptionStylePanel } from "./caption-style-panel";
import { CaptionEditPanel } from "./caption-edit-panel";
import type { CaptionObject } from "./caption-model";

/** A caption's own controls: correcting its words and when each is said. */
export function CaptionProperties({
  object,
  onChange,
}: PropertiesProps<CaptionObject>) {
  const { t } = useAppTranslate();
  const [editing, setEditing] = useState(false);
  const [styling, setStyling] = useState(false);

  return (
    <ToolbarGroup aria-label={t("features.studioV2.caption.label")}>
      <ToolbarButton
        size="default"
        className="gap-1.5"
        onClick={() => setEditing(true)}
      >
        <PencilSimpleLineIcon aria-hidden />
        {t("features.studioV2.caption.edit")}
      </ToolbarButton>
      <ToolbarButton
        size="default"
        className="gap-1.5"
        onClick={() => setStyling(true)}
      >
        <PaletteIcon aria-hidden />
        {t("features.studioV2.caption.style")}
      </ToolbarButton>
      <CaptionStylePanel
        open={styling}
        onOpenChange={setStyling}
        object={object}
        onChange={onChange}
      />
      <CaptionEditPanel
        open={editing}
        onOpenChange={setEditing}
        words={object.words}
        onChange={(words) => onChange({ words })}
      />
    </ToolbarGroup>
  );
}
