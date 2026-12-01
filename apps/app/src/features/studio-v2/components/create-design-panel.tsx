import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { useAppTranslate } from "@/shared/hooks";
import { DESIGN_TITLE_MAX_LENGTH, type NewDesign } from "../model/design";
import {
  CUSTOM_SIZE_ID,
  DESIGN_SIZE_PRESETS,
  isValidSide,
  parseSide,
} from "../model/design-sizes";
import { ResponsivePanel } from "./responsive-panel";
import { SizePicker } from "./size-picker";

interface CreateDesignPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  onSubmit: (design: NewDesign) => void;
}

const FIRST_SIZE = DESIGN_SIZE_PRESETS[0];

/** Picks a canvas size and a name for a new design. */
export function CreateDesignPanel({
  open,
  onOpenChange,
  pending,
  onSubmit,
}: CreateDesignPanelProps) {
  const { t } = useAppTranslate();
  const [title, setTitle] = useState(() =>
    t("features.studioV2.create.defaultTitle"),
  );
  const [sizeId, setSizeId] = useState(FIRST_SIZE.id);
  const [customWidth, setCustomWidth] = useState(String(FIRST_SIZE.width));
  const [customHeight, setCustomHeight] = useState(String(FIRST_SIZE.height));

  // The form starts fresh each time the panel opens. It resets while rendering (not in an effect, and not by
  // remounting with a key), so the panel stays mounted and its sheet/dialog still plays its opening motion.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTitle(t("features.studioV2.create.defaultTitle"));
      setSizeId(FIRST_SIZE.id);
      setCustomWidth(String(FIRST_SIZE.width));
      setCustomHeight(String(FIRST_SIZE.height));
    }
  }

  const preset = DESIGN_SIZE_PRESETS.find((size) => size.id === sizeId);
  const width = preset ? preset.width : parseSide(customWidth);
  const height = preset ? preset.height : parseSide(customHeight);
  const sizeValid = isValidSide(width) && isValidSide(height);
  const canSubmit = title.trim().length > 0 && sizeValid && !pending;

  const submit = () => {
    if (canSubmit) onSubmit({ title: title.trim(), width, height });
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("features.studioV2.create.heading")}
      closeLabel={t("features.studioV2.close")}
      footer={
        <Button
          variant="tinted"
          disabled={!canSubmit}
          loading={pending}
          onClick={submit}
        >
          {t("features.studioV2.create.submit")}
        </Button>
      }
    >
      <form
        className="flex flex-col gap-section"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Input
          size="sm"
          label={t("features.studioV2.create.titleLabel")}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={DESIGN_TITLE_MAX_LENGTH}
          enterKeyHint="done"
          autoComplete="off"
          clearable
          onClear={() => setTitle("")}
          clearLabel={t("features.studioV2.create.clearTitle")}
        />
        <SizePicker
          value={sizeId}
          onValueChange={setSizeId}
          customWidth={customWidth}
          customHeight={customHeight}
          onCustomWidthChange={setCustomWidth}
          onCustomHeightChange={setCustomHeight}
          customError={sizeId === CUSTOM_SIZE_ID && !sizeValid}
        />
      </form>
    </ResponsivePanel>
  );
}
