import { useState, type ReactNode } from "react";
import { useLocation } from "react-router";

import { useAppTranslate } from "@/shared/hooks";
import { useGenerationPromptBox } from "../../hooks/use-generation-prompt-box";
import type { StudioPageState } from "../hooks/use-studio-page";
import { useResultNudge } from "../hooks/use-result-nudge";
import {
  supportsCameraMove,
  withCameraMove,
  type CameraMoveId,
} from "../model/camera-moves";
import { CHIP_FIELDS, NON_SETTING_FIELDS } from "../model/composer-fields";
import {
  clearPendingGeneration,
  savePendingGeneration,
} from "../model/pending-generation";
import { StudioComposer } from "./composer";
import { FocusState } from "./focus-state";
import { PlanNudge } from "./plan-nudge";
import { StudioIntro } from "./studio-intro";

interface StudioWorkspaceProps {
  page: StudioPageState;
  feed: ReactNode;
  /** Sits right above the composer, such as the pictures picked for a comparison. */
  aboveComposer?: ReactNode;
}

/** The page itself: the empty start or the conversation, and the composer that floats at its end. */
export function StudioWorkspace({
  page,
  feed,
  aboveComposer,
}: StudioWorkspaceProps) {
  const { t } = useAppTranslate();
  const { pathname } = useLocation();
  const { media, composerIntent, compose, clearIntent } = page;
  const [camera, setCamera] = useState<CameraMoveId | undefined>(
    page.pendingCamera,
  );
  const lastRequest = page.lastTaskMessage ?? page.lastAssistantMessage;
  const showsNudge = useResultNudge(page);

  const studio = useGenerationPromptBox({
    advancedExcludedFieldNames: NON_SETTING_FIELDS,
    composerIntent,
    failedRequest: page.failedRequest,
    isLoading: page.isBusy,
    lastMessageConfig: lastRequest?.ai_model_config,
    lastMessageModelUuid: lastRequest?.ai_model_uuid,
    lastMessageStatus: page.lastTaskStatus,
    onComposerIntentApplied: (intentId) => {
      clearPendingGeneration(media);
      clearIntent(intentId);
    },
    onShortfall: (request) =>
      savePendingGeneration(media, { ...request, camera }, pathname),
    onSubmit: async (data, modelUuid) => {
      const move =
        media === "VIDEO" && supportsCameraMove(data.mode) ? camera : undefined;
      const prompt = withCameraMove(String(data.prompt ?? ""), move);
      const result = await page.handleForm(
        prompt ? { ...data, prompt } : data,
        modelUuid,
      );
      if (result !== false) clearPendingGeneration(media);
      return result;
    },
    promptBoxFieldNames: CHIP_FIELDS,
    successfulMessageClearKey: page.successfulMessageClearKey,
    supportedOutputs: [media],
    validationErrorTitle: t("common.error"),
    validationFieldErrorMessage: t("common.invalidField"),
  });

  return (
    <>
      {page.shouldShowIntro ? (
        <StudioIntro
          media={media}
          dynamicForm={studio.dynamicForm}
          disabled={studio.isFormBusy}
          onPick={(config) => compose({ config })}
        />
      ) : null}
      <section
        aria-label={t(
          media === "IMAGE"
            ? "pages.generation.image.chat.timelineLabel"
            : "pages.generation.video.studio.timelineLabel",
        )}
        data-empty={page.shouldShowIntro || undefined}
        className="flex w-full flex-1 flex-col gap-section pt-4 pb-6 data-empty:hidden"
      >
        {feed}
        {page.isBusy && !page.isReviewing ? (
          <FocusState phase={page.focusPhase} media={media} />
        ) : null}
        {showsNudge ? <PlanNudge media={media} moment="result" /> : null}
      </section>
      <div
        data-generation-composer
        // On a phone held sideways it would cover most of the page, so there it stays in the flow.
        className="sticky bottom-0 z-20 flex w-full flex-col gap-group pb-2 lg:pb-4 [@media(orientation:landscape)_and_(height<30rem)]:static"
      >
        {aboveComposer}
        <StudioComposer
          media={media}
          studio={studio}
          isGenerating={page.isBusy}
          camera={camera}
          onCameraChange={setCamera}
          intent={composerIntent}
          onDismissIntent={() =>
            composerIntent && clearIntent(composerIntent.id)
          }
        />
      </div>
    </>
  );
}
