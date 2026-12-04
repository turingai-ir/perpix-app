import { useState } from "react";
import {
  MinusIcon,
  PencilSimpleIcon,
  PlusIcon,
  TextAaIcon,
} from "@phosphor-icons/react";

import { ToolbarButton, ToolbarGroup } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import { ColorSwatches } from "../../components/color-swatches";
import type { PropertiesProps } from "../base";
import { TextEditPanel } from "./text-edit-panel";
import { TextStylePanel } from "./text-style-panel";
import {
  MAX_FONT_SIZE,
  MIN_FONT_SIZE,
  heightFor,
  type TextObject,
} from "./text-model";

const SIZE_STEP = 1.15;

/** A text's own controls: its words, its size and its colour. */
export function TextProperties({
  object,
  onChange,
}: PropertiesProps<TextObject>) {
  const { t } = useAppTranslate();
  const [editing, setEditing] = useState(false);
  const [styling, setStyling] = useState(false);

  const resize = (factor: number) => {
    const fontSize = Math.min(
      MAX_FONT_SIZE,
      Math.max(MIN_FONT_SIZE, Math.round(object.fontSize * factor)),
    );
    onChange({
      fontSize,
      height: heightFor(object.text, fontSize, object.width, object.weight),
    });
  };

  return (
    <>
      <ToolbarGroup aria-label={t("features.studioV2.editor.textLabel")}>
        <ToolbarButton
          aria-label={t("features.studioV2.editor.editText")}
          onClick={() => setEditing(true)}
        >
          <PencilSimpleIcon aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          aria-label={t("features.studioV2.editor.smallerText")}
          onClick={() => resize(1 / SIZE_STEP)}
        >
          <MinusIcon aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          aria-label={t("features.studioV2.editor.biggerText")}
          onClick={() => resize(SIZE_STEP)}
        >
          <PlusIcon aria-hidden />
        </ToolbarButton>
        <ToolbarButton
          aria-label={t("features.studioV2.textStyle.title")}
          onClick={() => setStyling(true)}
        >
          <TextAaIcon aria-hidden />
        </ToolbarButton>
      </ToolbarGroup>
      <ColorSwatches
        value={object.color}
        onChange={(color) => onChange({ color })}
      />
      <TextEditPanel
        key={object.text}
        open={editing}
        onOpenChange={setEditing}
        title={t("features.studioV2.editor.editText")}
        initial={object.text}
        confirmLabel={t("features.studioV2.editor.saveText")}
        onConfirm={(text) =>
          onChange({
            text,
            height: heightFor(
              text,
              object.fontSize,
              object.width,
              object.weight,
            ),
          })
        }
      />
      <TextStylePanel
        open={styling}
        onOpenChange={setStyling}
        object={object}
        onChange={(style) => {
          const weight = style.weight ?? object.weight;
          onChange({
            ...style,
            height: heightFor(
              object.text,
              object.fontSize,
              object.width,
              weight,
            ),
          });
        }}
      />
    </>
  );
}
