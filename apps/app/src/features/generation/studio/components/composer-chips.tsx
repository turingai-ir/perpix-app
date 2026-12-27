import { useWatch } from "react-hook-form";

import { PromptComposerParams } from "@perpix/ui/components/prompt-composer";
import { ConfigSettingsSheet } from "@/features/dynamic-config";
import { useAppTranslate } from "@/shared/hooks";
import { GenerationRulesDialog } from "../../components/prompt-box/generation-rules-dialog";
import type { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import { supportsCameraMove, type CameraMoveId } from "../model/camera-moves";
import {
  getSettingFieldNames,
  hasAudioChip,
  hasChip,
  hasCutoutChip,
} from "../model/composer-fields";
import type { StudioMedia } from "../model/templates";
import { CameraPicker } from "./camera-picker";
import { DurationPicker } from "./duration-picker";
import { AudioToggle, CutoutToggle } from "./feature-toggles";
import { FormatPicker } from "./format-picker";

/** How the result should look: one chip per choice, each showing what is chosen now. */
export function ComposerChips({
  media,
  studio,
  camera,
  onCameraChange,
}: {
  media: StudioMedia;
  studio: ReturnType<typeof useGenerationPromptBox>;
  camera?: CameraMoveId;
  onCameraChange: (move: CameraMoveId | undefined) => void;
}) {
  const { t } = useAppTranslate();
  const { dynamicForm, isFormBusy, model } = studio;
  const mode = useWatch({ control: dynamicForm.control, name: "mode" });
  const shows = (name: string) => hasChip(dynamicForm, name);
  const isVideo = media === "VIDEO";

  return (
    <PromptComposerParams
      aria-label={t("pages.generation.studio.options")}
      // One row to swipe on a phone, with room for the focus ring; from there on nothing is hidden.
      className="-m-1 w-auto min-w-0 basis-full p-1 sm:m-0 sm:basis-auto sm:flex-wrap sm:overflow-visible sm:p-0"
    >
      {(["aspect_ratio", "resolution"] as const).filter(shows).map((name) => (
        <FormatPicker
          key={name}
          fieldName={name}
          dynamicForm={dynamicForm}
          disabled={isFormBusy}
        />
      ))}
      {shows("duration") ? (
        <DurationPicker dynamicForm={dynamicForm} disabled={isFormBusy} />
      ) : null}
      {isVideo && studio.isPromptFieldVisible && supportsCameraMove(mode) ? (
        <CameraPicker
          value={camera}
          onChange={onCameraChange}
          disabled={isFormBusy}
        />
      ) : null}
      {hasAudioChip(dynamicForm) ? (
        <AudioToggle dynamicForm={dynamicForm} disabled={isFormBusy} />
      ) : null}
      {hasCutoutChip(dynamicForm) ? (
        <CutoutToggle dynamicForm={dynamicForm} disabled={isFormBusy} />
      ) : null}
      <ConfigSettingsSheet
        dynamicForm={dynamicForm}
        fieldNames={getSettingFieldNames(
          dynamicForm,
          studio.advancedFieldNames,
          media,
        )}
        disabled={isFormBusy}
        modelName={
          model.modelState.data?.display_name ?? model.modelState.data?.name
        }
      />
      <GenerationRulesDialog />
    </PromptComposerParams>
  );
}
