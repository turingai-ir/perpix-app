import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import { getPromptConfigFieldNames } from "@/features/dynamic-config";
import type { GenerationPromptBoxProps } from "@/features/generation/components/prompt-box/types";
import { useGenerationDynamicForm } from "@/features/generation/hooks/use-generation-dynamic-form";
import { useGenerationFormSubmit } from "@/features/generation/hooks/use-generation-form-submit";
import { useEstimateTaskCost } from "./use-estimate-task-cost";
import { useGenerationComposerIntent } from "./use-generation-composer-intent";
import {
  clearPromptDraft,
  readPromptDraft,
  writePromptDraft,
} from "./use-prompt-draft";
import { useRestoreFailedRequest } from "./use-restore-failed-request";

type Input = Pick<
  GenerationPromptBoxProps,
  | "advancedExcludedFieldNames"
  | "composerIntent"
  | "configDefaultsResolver"
  | "failedRequest"
  | "isLoading"
  | "lastMessageConfig"
  | "lastMessageModelUuid"
  | "lastMessageStatus"
  | "onSubmit"
  | "onComposerIntentApplied"
  | "promptBoxFieldNames"
  | "successfulMessageClearKey"
  | "supportedOutputs"
> & {
  onShortfall?: Parameters<typeof useGenerationFormSubmit>[0]["onShortfall"];
  validationErrorTitle: string;
  validationFieldErrorMessage: string;
};

export function useGenerationPromptBox(input: Input) {
  const lastSuccessfulMessageClearKeyRef = useRef<string | undefined>(
    undefined,
  );
  const lastSubmissionRef = useRef<{ prompt: string } | undefined>(undefined);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const appliedUrlPromptRef = useRef<string | null>(null);
  const restoredDraftRef = useRef(false);
  const draftMode = input.supportedOutputs[0] === "VIDEO" ? "VIDEO" : "IMAGE";
  const { dynamicForm, model } = useGenerationDynamicForm(input);
  const {
    estimatedCostUsdmicro,
    isEstimating,
    needsMoreInput,
    reservedCostUsdmicro,
  } = useEstimateTaskCost({
    dynamicForm,
    model,
    taskType: input.supportedOutputs[0],
  });
  const submitState = useGenerationFormSubmit({
    dynamicForm,
    reservedCostUsdmicro,
    isLoading: input.isLoading,
    isUploadingMedia,
    model,
    onShortfall: input.onShortfall,
    onSubmit: async (data, modelUuid) => {
      const previous = lastSubmissionRef.current;
      const submission = { prompt: String(data.prompt ?? "") };
      lastSubmissionRef.current = submission;
      let submitted = false;
      try {
        const result = await input.onSubmit(data, modelUuid);
        submitted = result !== false;
        return result;
      } finally {
        if (!submitted && lastSubmissionRef.current === submission) {
          lastSubmissionRef.current = previous;
        }
      }
    },
    validationErrorTitle: input.validationErrorTitle,
    validationFieldErrorMessage: input.validationFieldErrorMessage,
  });
  const promptBoxConfigFieldNames = getPromptConfigFieldNames({
    dynamicForm,
    includedFields: input.promptBoxFieldNames,
  });
  const advancedFieldNames = getPromptConfigFieldNames({
    dynamicForm,
    excludedFields: input.advancedExcludedFieldNames,
  });
  const composerIntent = useGenerationComposerIntent({
    dynamicForm,
    intent: input.composerIntent,
    model,
    onApplied: input.onComposerIntentApplied,
  });
  useRestoreFailedRequest({
    dynamicForm,
    model,
    request: input.failedRequest,
  });

  useEffect(() => {
    if (!input.successfulMessageClearKey) return;
    if (
      lastSuccessfulMessageClearKeyRef.current ===
      input.successfulMessageClearKey
    ) {
      return;
    }

    lastSuccessfulMessageClearKeyRef.current = input.successfulMessageClearKey;
    // `getFieldState().isDirty` is only correct once `formState.dirtyFields` is subscribed to, which this hook
    // never does, so a typed draft read as clean and was wiped. The value itself tells an unsent prompt.
    const prompt = dynamicForm.getValues("prompt");
    const hasUnsubmittedPrompt =
      typeof prompt === "string" &&
      prompt.trim() !== "" &&
      prompt !== lastSubmissionRef.current?.prompt;
    if (hasUnsubmittedPrompt) return;

    dynamicForm.setValue("prompt", "", {
      shouldDirty: false,
      shouldTouch: false,
      shouldValidate: false,
    });
    clearPromptDraft(draftMode);
  }, [draftMode, dynamicForm, input.successfulMessageClearKey]);

  useEffect(() => {
    if (
      restoredDraftRef.current ||
      !dynamicForm.isReady ||
      !dynamicForm.properties.prompt ||
      searchParams.get("prompt")?.trim() ||
      input.composerIntent ||
      input.failedRequest
    ) {
      return;
    }
    restoredDraftRef.current = true;
    const current = String(dynamicForm.getValues("prompt") ?? "").trim();
    if (current) return;
    const saved = readPromptDraft(draftMode);
    if (saved) {
      dynamicForm.setValue("prompt", saved, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
      });
    }
  }, [
    draftMode,
    dynamicForm,
    dynamicForm.isReady,
    dynamicForm.properties.prompt,
    input.composerIntent,
    input.failedRequest,
    searchParams,
  ]);

  useEffect(() => {
    const subscription = dynamicForm.watch((values, { name }) => {
      if (name !== undefined && name !== "prompt") return;
      const text = typeof values.prompt === "string" ? values.prompt : "";
      writePromptDraft(draftMode, text);
    });
    return () => subscription.unsubscribe();
  }, [draftMode, dynamicForm]);

  useEffect(() => {
    const promptParam = searchParams.get("prompt")?.trim();
    if (
      !promptParam ||
      appliedUrlPromptRef.current === promptParam ||
      !dynamicForm.isReady ||
      !dynamicForm.properties.prompt
    ) {
      return;
    }

    appliedUrlPromptRef.current = promptParam;
    dynamicForm.setValue("prompt", promptParam, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("prompt");
    setSearchParams(nextParams, { replace: true });
  }, [dynamicForm, searchParams, setSearchParams]);

  return {
    advancedFieldNames,
    composerIntentBlocked: composerIntent.isBlocked,
    composerIntentFull: composerIntent.isFull,
    dynamicForm,
    estimatedCostUsdmicro,
    isEstimating,
    needsMoreInput,
    reservedCostUsdmicro,
    ...submitState,
    isUploadingMedia,
    model,
    promptBoxConfigFieldNames,
    setIsUploadingMedia,
  };
}
