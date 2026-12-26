import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { AiRegistryModelSupportedTypesEnumMap } from "@/shared/api";
import { GeneratedMediaField, useGenerationPage } from "../../hooks";
import type { GenerationFocusPhase } from "../../components/generation-focus-state";
import type { GenerationComposerIntent } from "../../model/conversation";
import { isUnderReview } from "../../model/failure-details";

function getFocusPhase(
  optimisticStatus: string | undefined,
  taskStatus: string | null | undefined,
): GenerationFocusPhase {
  if (optimisticStatus === "submitting") return "submitting";
  if (taskStatus === "IN_PROGRESS") return "processing";
  return "queued";
}

function createImageToVideoIntent(
  searchParams: URLSearchParams,
): GenerationComposerIntent | undefined {
  const imageId = searchParams.get("image")?.trim();
  if (!imageId) return undefined;
  const prompt = searchParams.get("prompt")?.trim();
  return {
    id: crypto.randomUUID(),
    config: {
      mode: "image_to_video",
      frame_images: [imageId],
      ...(prompt ? { prompt } : {}),
    },
    fallbackImageField: "reference_images",
  };
}

export function useVideoStudio() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [searchParams, setSearchParams] = useSearchParams();
  const [composerIntent, setComposerIntent] = useState<
    GenerationComposerIntent | undefined
  >(() => createImageToVideoIntent(searchParams));

  useEffect(() => {
    if (!searchParams.get("image")?.trim()) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("image");
    nextParams.delete("prompt");
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const generationPage = useGenerationPage({
    generatedMediaField: GeneratedMediaField.VIDEO,
    historyPath: APP_ROUTES_KEY.generation.video.history.path,
    taskType: AiRegistryModelSupportedTypesEnumMap.VIDEO,
  });

  const lastTaskStatus =
    generationPage.lastAssistantMessage?.task_status ??
    generationPage.lastTaskMessage?.task_status;
  const focusPhase = getFocusPhase(
    generationPage.optimisticTurn?.status,
    lastTaskStatus,
  );

  return {
    t,
    composerIntent,
    setComposerIntent,
    focusPhase,
    isReviewing: isUnderReview(generationPage.lastAssistantMessage),
    lastTaskStatus,
    ...generationPage,
  };
}
