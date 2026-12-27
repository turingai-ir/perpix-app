import type { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import { hasChip } from "../model/composer-fields";
import type { StudioMedia } from "../model/templates";
import { MediaSwitch } from "./media-switch";
import { ModePicker } from "./mode-picker";
import { ModelPicker } from "./model-picker";

/** What is made, by which model and from what: every other option follows from these, so they come first. */
export function ComposerHeader({
  media,
  studio,
  isGenerating,
}: {
  media: StudioMedia;
  studio: ReturnType<typeof useGenerationPromptBox>;
  isGenerating: boolean;
}) {
  const { dynamicForm, isFormBusy, isUploadingMedia, model } = studio;
  return (
    <div
      data-composer-header
      className="flex min-w-0 flex-wrap items-center gap-group"
    >
      <MediaSwitch
        media={media}
        dynamicForm={dynamicForm}
        disabled={isUploadingMedia}
      />
      <ModelPicker
        media={media}
        model={model}
        disabled={isGenerating || isUploadingMedia}
      />
      {media === "VIDEO" && hasChip(dynamicForm, "mode") ? (
        <ModePicker
          dynamicForm={dynamicForm}
          disabled={isFormBusy || isUploadingMedia}
        />
      ) : null}
    </div>
  );
}
