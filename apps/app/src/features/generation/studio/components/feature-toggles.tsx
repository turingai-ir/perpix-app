import { useWatch } from "react-hook-form";
import { ScissorsIcon, Volume2Icon } from "@animateicons/react/lucide";

import { Toggle } from "@perpix/ui/components/toggle";
import type { DynamicConfigForm } from "@/features/dynamic-config";
import { useAppTranslate } from "@/shared/hooks";

interface FeatureToggleProps {
  dynamicForm: DynamicConfigForm;
  disabled?: boolean;
}

const EDITED = {
  shouldDirty: true,
  shouldTouch: true,
  shouldValidate: true,
} as const;

/** Whether the video comes with sound. */
export function AudioToggle({ dynamicForm, disabled }: FeatureToggleProps) {
  const { t } = useAppTranslate();
  const value = useWatch({
    control: dynamicForm.control,
    name: "generate_audio",
  });
  return (
    <Toggle
      variant="outline"
      className="gap-group"
      disabled={disabled}
      pressed={value === true}
      onPressedChange={(pressed) =>
        dynamicForm.setValue("generate_audio", pressed, EDITED)
      }
    >
      <Volume2Icon aria-hidden="true" />
      {t("pages.generation.studio.audio")}
    </Toggle>
  );
}

const CUTOUT_FORMATS = ["PNG", "WEBP"];

/** Leaves the background out. The file has to be of a kind that can hold that, so the format follows. */
export function CutoutToggle({ dynamicForm, disabled }: FeatureToggleProps) {
  const { t } = useAppTranslate();
  const value = useWatch({ control: dynamicForm.control, name: "background" });
  const change = (pressed: boolean) => {
    const formats = dynamicForm.getFieldMeta("output_format")?.options ?? [];
    const format = String(dynamicForm.getValues("output_format") ?? "");
    const usable = CUTOUT_FORMATS.find((name) => formats.includes(name));
    if (pressed && usable && !CUTOUT_FORMATS.includes(format)) {
      dynamicForm.setValue("output_format", usable, EDITED);
    }
    dynamicForm.setValue(
      "background",
      pressed
        ? "transparent"
        : (dynamicForm.properties.background?.default ?? "auto"),
      EDITED,
    );
  };
  return (
    <Toggle
      variant="outline"
      className="gap-group"
      disabled={disabled}
      pressed={value === "transparent"}
      onPressedChange={change}
    >
      <ScissorsIcon aria-hidden="true" />
      {t("pages.generation.studio.cutout")}
    </Toggle>
  );
}
