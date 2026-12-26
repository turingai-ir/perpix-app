import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";

import { getPromptConfigFieldNames } from "@/features/dynamic-config";
import type { GenerationPromptBoxProps } from "@/features/generation/components/prompt-box/types";
import { useGenerationDynamicForm } from "@/features/generation/hooks/use-generation-dynamic-form";
import { useGenerationFormSubmit } from "@/features/generation/hooks/use-generation-form-submit";
import { useEstimateTaskCost } from "./use-estimate-task-cost";
import { useGenerationComposerIntent } from "./use-generation-composer-intent";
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
  const draftKey = `perpix:prompt-draft:${input.supportedOutputs[0] ?? "IMAGE"}`;
  const { dynamicForm, model } = useGenerationDynamicForm(input);
  const { estimatedCostUsdmicro, isEstimating, needsMoreInput } =
    useEstimateTaskCost({
      dynamicForm,
      model,
      taskType: input.supportedOutputs[0],
    });
  const submitState = useGenerationFormSubmit({
    dynamicForm,
    estimatedCostUsdmicro,
    isLoading: input.isLoading,
    isUploadingMedia,
    model,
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
    try {
      window.sessionStorage.removeItem(draftKey);
    } catch {
      // Ignore storage errors in restricted WebViews.
    }
  }, [draftKey, dynamicForm, input.successfulMessageClearKey]);

  useEffect(() => {
    if (
      restoredDraftRef.current ||
      !dynamicForm.isReady ||
      !dynamicForm.properties.prompt ||
      searchParams.get("prompt")?.trim() ||
      input.composerIntent
    ) {
      return;
    }
    restoredDraftRef.current = true;
    const current = String(dynamicForm.getValues("prompt") ?? "").trim();
    if (current) return;
    try {
      const saved = window.sessionStorage.getItem(draftKey);
      if (saved) {
        dynamicForm.setValue("prompt", saved, {
          shouldDirty: false,
          shouldTouch: false,
          shouldValidate: false,
        });
      }
    } catch {
      // Ignore storage errors.
    }
  }, [
    draftKey,
    dynamicForm,
    dynamicForm.isReady,
    dynamicForm.properties.prompt,
    input.composerIntent,
    searchParams,
  ]);

  useEffect(() => {
    const subscription = dynamicForm.watch((values, { name }) => {
      if (name !== undefined && name !== "prompt") return;
      try {
        const text = typeof values.prompt === "string" ? values.prompt : "";
        if (text.trim()) {
          window.sessionStorage.setItem(draftKey, text);
        } else {
          window.sessionStorage.removeItem(draftKey);
        }
      } catch {
        // Ignore storage errors.
      }
    });
    return () => subscription.unsubscribe();
  }, [draftKey, dynamicForm]);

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
    dynamicForm,
    estimatedCostUsdmicro,
    isEstimating,
    needsMoreInput,
    ...submitState,
    isUploadingMedia,
    model,
    promptBoxConfigFieldNames,
    setIsUploadingMedia,
  };
}
