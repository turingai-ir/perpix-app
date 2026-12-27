import { startTransition, useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";

import { APP_ROUTES_KEY } from "@/app/router/routes";
import type { SchemaAiTaskMessageResponse } from "@/shared/api";
import { trackEvent } from "@/shared/lib/analytics";
import { appEventBus } from "@/shared/lib/event-bus";
import { GeneratedMediaField, useGenerationPage } from "../../hooks";
import type { GenerationComposerIntent } from "../../model/conversation";
import { isUnderReview } from "../../model/failure-details";
import { createSwitchIntent } from "../model/media-switch";
import { readPendingGeneration } from "../model/pending-generation";
import type { StudioMedia } from "../model/templates";

export type GenerationFocusPhase = "submitting" | "queued" | "processing";

const STUDIO_ROUTES = {
  IMAGE: APP_ROUTES_KEY.generation.image,
  VIDEO: APP_ROUTES_KEY.generation.video,
} as const;

function getFocusPhase(
  optimisticStatus: string | undefined,
  taskStatus: string | null | undefined,
): GenerationFocusPhase {
  if (optimisticStatus === "submitting") return "submitting";
  if (taskStatus === "IN_PROGRESS") return "processing";
  return "queued";
}

/** Everything a studio page does, whichever media it makes: the conversation, and what is on its way to the composer. */
export function useStudioPage(media: StudioMedia) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const route = STUDIO_ROUTES[media];

  // A request that waited for a top-up comes back, unless the address brings something newer.
  const [pending] = useState(() =>
    searchParams.has("image") || searchParams.has("prompt")
      ? undefined
      : readPendingGeneration(media, pathname),
  );
  const [composerIntent, setComposerIntent] = useState<
    GenerationComposerIntent | undefined
  >(() =>
    pending
      ? {
          id: crypto.randomUUID(),
          config: pending.config,
          modelUuid: pending.modelUuid,
          replace: true,
        }
      : createSwitchIntent(media, searchParams),
  );

  useEffect(() => {
    if (!searchParams.has("image")) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("image");
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const page = useGenerationPage({
    generatedMediaField:
      media === "IMAGE" ? GeneratedMediaField.IMAGE : GeneratedMediaField.VIDEO,
    historyPath: route.history.path,
    taskType: media,
  });
  const lastTaskStatus =
    page.lastAssistantMessage?.task_status ?? page.lastTaskMessage?.task_status;

  /** Puts something into the composer and brings the composer into view. Nothing is generated yet. */
  const compose = (intent: Omit<GenerationComposerIntent, "id">) => {
    startTransition(() => {
      setComposerIntent({ id: crypto.randomUUID(), ...intent });
    });
    appEventBus.emit("SCROLL_APP_LAYOUT_UNTIL_END", { force: true });
  };
  const clearIntent = useCallback((intentId: string) => {
    setComposerIntent((current) =>
      current?.id === intentId ? undefined : current,
    );
  }, []);

  const nextSteps = {
    useAsReference: (fileId: string) => {
      trackEvent("generation_next_step:reference");
      compose({
        config: { reference_images: [fileId] },
        mergeReferences: true,
        requiredFields: ["reference_images"],
      });
    },
    animate: (fileId: string, prompt?: string) => {
      trackEvent("generation_next_step:animate");
      const params = new URLSearchParams({ image: fileId });
      const trimmedPrompt = prompt?.trim();
      if (trimmedPrompt) params.set("prompt", trimmedPrompt);
      void navigate(`${STUDIO_ROUTES.VIDEO.path}?${params.toString()}`);
    },
    extendVideo: (fileId: string) => {
      trackEvent("generation_next_step:extend");
      compose({
        config: {},
        requiredModes: ["video_extend"],
        sourceVideoId: fileId,
      });
    },
    changeVideo: (fileId: string) => {
      trackEvent("generation_next_step:edit_video");
      compose({
        config: {},
        requiredModes: ["video_edit", "video_to_video"],
        sourceVideoId: fileId,
      });
    },
    addCaptions: (fileId: string) => {
      trackEvent("generation_next_step:captions");
      void navigate(
        `${APP_ROUTES_KEY.studio.path}?${new URLSearchParams({ video: fileId }).toString()}`,
      );
    },
    editRequest: (message: SchemaAiTaskMessageResponse) => {
      const { config, modelUuid } = page.resolveMessageRequest(message);
      if (!modelUuid) return;
      trackEvent("generation_next_step:edit_request");
      compose({ config, modelUuid, replace: true });
    },
    again: (message: SchemaAiTaskMessageResponse) => {
      trackEvent("generation_next_step:again");
      void page.handleRetry(message);
    },
  };

  return {
    ...page,
    media,
    composerIntent,
    compose,
    clearIntent,
    focusPhase: getFocusPhase(page.optimisticTurn?.status, lastTaskStatus),
    isReviewing: isUnderReview(page.lastAssistantMessage),
    lastTaskStatus,
    newConversationPath: route.path,
    nextSteps,
    pendingCamera: pending?.camera,
  };
}

export type StudioPageState = ReturnType<typeof useStudioPage>;
