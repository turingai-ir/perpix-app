import { useState } from "react";
import {
  ClosedCaptioningIcon,
  PaletteIcon,
  PencilSimpleLineIcon,
} from "@phosphor-icons/react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@perpix/ui/components/dropdown-menu";
import { ToolbarButton, ToolbarGroup } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import type { PropertiesProps } from "../base";
import { CaptionStylePanel } from "./caption-style-panel";
import { CaptionEditPanel } from "./caption-edit-panel";
import type { CaptionObject } from "./caption-model";

/** A caption's own controls: its words and when each is said, and its style. */
export function CaptionProperties({
  object,
  onChange,
}: PropertiesProps<CaptionObject>) {
  const { t } = useAppTranslate();
  const [editing, setEditing] = useState(false);
  const [styling, setStyling] = useState(false);

  return (
    <ToolbarGroup aria-label={t("features.studioV2.caption.label")}>
      {/* One button for the caption: its two jobs are in a menu, so the dock has room for the rest on a phone. */}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <ToolbarButton
              size="default"
              variant="tinted"
              className="gap-1.5"
            />
          }
        >
          <ClosedCaptioningIcon aria-hidden />
          {t("features.studioV2.caption.label")}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setEditing(true)}>
            <PencilSimpleLineIcon aria-hidden />
            {t("features.studioV2.caption.edit")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setStyling(true)}>
            <PaletteIcon aria-hidden />
            {t("features.studioV2.caption.style")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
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
