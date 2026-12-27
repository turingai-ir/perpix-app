import { useRef } from "react";
import { FormProvider, useWatch } from "react-hook-form";

import { PromptComposer } from "@perpix/ui/components/prompt-composer";
import { useAppTranslate } from "@/shared/hooks";
import { useComposerAboveKeyboard } from "../../hooks/use-composer-above-keyboard";
import type { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import type { GenerationComposerIntent } from "../../model/conversation";
import type { CameraMoveId } from "../model/camera-moves";
import type { StudioMedia } from "../model/templates";
import { StudioAttachments } from "./attachments";
import { ComposerChips } from "./composer-chips";
import { ComposerFooter } from "./composer-footer";
import { ComposerHeader } from "./composer-header";
import { IntentNotice } from "./intent-notice";
import { PromptInput } from "./prompt-input";

interface StudioComposerProps {
  media: StudioMedia;
  studio: ReturnType<typeof useGenerationPromptBox>;
  isGenerating: boolean;
  camera?: CameraMoveId;
  onCameraChange: (move: CameraMoveId | undefined) => void;
  intent?: GenerationComposerIntent;
  onDismissIntent: () => void;
}

/** The one composer of both studios: what to make, from what, with which settings, and what it costs. */
export function StudioComposer({
  media,
  studio,
  isGenerating,
  camera,
  onCameraChange,
  intent,
  onDismissIntent,
}: StudioComposerProps) {
  const { t } = useAppTranslate();
  const formRef = useRef<HTMLFormElement>(null);
  useComposerAboveKeyboard(formRef);
  const { dynamicForm, isFormBusy, model } = studio;
  const mode = useWatch({ control: dynamicForm.control, name: "mode" });
  const imagePlaceholder = t(
    "pages.generation.image.promptBox.promptTextArea.placeholder",
  );
  const videoPlaceholder = t(
    `pages.generation.video.studio.modePlaceholders.${String(mode ?? "default")}`,
    {
      defaultValue: t(
        "pages.generation.video.promptBox.promptTextArea.placeholder",
      ),
    },
  );

  return (
    <FormProvider {...dynamicForm.form}>
      <PromptComposer
        busy={isGenerating}
        data-generation-composer-card
        render={
          <form
            ref={formRef}
            noValidate
            onSubmit={(event) => void studio.handleFormSubmit(event)}
          />
        }
      >
        {intent && studio.composerIntentBlocked ? (
          <IntentNotice
            intent={intent}
            studio={studio}
            onDismiss={onDismissIntent}
          />
        ) : null}
        <ComposerHeader
          media={media}
          studio={studio}
          isGenerating={isGenerating}
        />
        {studio.isPromptFieldVisible ? (
          <PromptInput
            dynamicForm={dynamicForm}
            disabled={isFormBusy}
            label={t(
              media === "IMAGE"
                ? "pages.generation.image.studio.composerLabel"
                : "pages.generation.video.studio.composerLabel",
            )}
            placeholder={
              media === "IMAGE" ? imagePlaceholder : videoPlaceholder
            }
          />
        ) : null}
        <div className="flex min-w-0 flex-wrap items-center gap-group">
          <StudioAttachments
            key={model.currentModel}
            media={media}
            studio={studio}
          />
          <ComposerChips
            media={media}
            studio={studio}
            camera={camera}
            onCameraChange={onCameraChange}
          />
        </div>
        <ComposerFooter
          media={media}
          studio={studio}
          isGenerating={isGenerating}
        />
      </PromptComposer>
    </FormProvider>
  );
}
