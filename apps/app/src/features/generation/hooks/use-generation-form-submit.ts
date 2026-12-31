import type { SubmitEventHandler } from "react";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import { claimApiError } from "@/shared/lib/event-bus";

import type { DynamicConfigForm } from "@/features/dynamic-config";
import type { GenerationPromptBoxProps } from "@/features/generation/components/prompt-box/types";
import type { useModel } from "@/features/generation/hooks/use-model";
import { showDynamicFormErrorsToast } from "@/features/generation/components/dynamic-form-errors-toast";
import { handleGenerationApplicationError } from "@/features/generation/services/handle-generation-application-error";
import { usePricingFeature } from "@/features/pricing";
import { useWallet, useWalletChargeDialog } from "@/features/wallet";
import { isExplainedByForm } from "@/features/generation/model/generation-application-error";
import { getGenerationErrorMessageKey } from "@/features/generation/model/generation-error-codes";
import type { PendingGeneration } from "@/features/generation/studio/model/pending-generation";
import {
  getShortfallTokens,
  INSUFFICIENT_BALANCE_ERROR_CODE,
  isWalletInDebt,
} from "@/features/generation/model/wallet-balance";

const MIN_PROMPT_LENGTH = 3;

export function isGenerationPromptInvalid({
  dynamicForm,
  isPromptFieldVisible,
  multiPrompt,
  prompt,
}: {
  dynamicForm: DynamicConfigForm;
  isPromptFieldVisible: boolean;
  multiPrompt: unknown;
  prompt: unknown;
}) {
  if (!isPromptFieldVisible) return false;

  const promptMeta = dynamicForm.getFieldMeta("prompt");
  const supportsMultiPrompt =
    Boolean(dynamicForm.getFieldMeta("multi_prompt")) &&
    dynamicForm.getValues("mode") === "text_to_video";
  const promptMinLength = supportsMultiPrompt
    ? Math.max(promptMeta?.property.minLength ?? 0, MIN_PROMPT_LENGTH)
    : (promptMeta?.property.minLength ?? MIN_PROMPT_LENGTH);
  const hasValidMultiPrompt =
    supportsMultiPrompt &&
    Array.isArray(multiPrompt) &&
    multiPrompt.some(
      (shot) =>
        typeof shot === "object" &&
        shot !== null &&
        "prompt" in shot &&
        String(shot.prompt).trim().length >= promptMinLength,
    );
  const needsPrompt = Boolean(promptMeta?.required) || supportsMultiPrompt;

  return (
    needsPrompt &&
    String(prompt ?? "").trim().length < promptMinLength &&
    !hasValidMultiPrompt
  );
}

type Input = Pick<GenerationPromptBoxProps, "isLoading" | "onSubmit"> & {
  dynamicForm: DynamicConfigForm;
  reservedCostUsdmicro?: number | null;
  isUploadingMedia: boolean;
  model: ReturnType<typeof useModel>;
  /** The request is about to wait for a top-up; keep it, the gateway leaves the app. */
  onShortfall?: (request: PendingGeneration) => void;
  validationErrorTitle: string;
  validationFieldErrorMessage: string;
};

export function useGenerationFormSubmit({
  dynamicForm,
  reservedCostUsdmicro,
  isLoading,
  isUploadingMedia,
  model,
  onSubmit,
  onShortfall,
  validationErrorTitle,
  validationFieldErrorMessage,
}: Input) {
  const { t } = useAppTranslate();
  const walletState = useWallet();
  const { openWalletCharge } = useWalletChargeDialog();
  const { openPricingFeature } = usePricingFeature();
  const isModelLocked = !model.isCurrentModelAllowed;
  const isPromptFieldVisible =
    Boolean(dynamicForm.properties.prompt) &&
    dynamicForm.isFieldVisible("prompt");
  const isFormBusy =
    Boolean(isLoading) ||
    !dynamicForm.isReady ||
    model.activeSubscriptionState.isLoading ||
    model.modelsListState.isLoading ||
    model.modelState.isLoading ||
    model.modelState.isPlaceholderData ||
    model.modelState.data?.uuid !== model.currentModel;
  const isSubmitDisabled =
    isFormBusy ||
    isUploadingMedia ||
    model.modelState.isError ||
    model.modelsListState.isError ||
    model.activeSubscriptionState.isError;

  const shortfallTokens = getShortfallTokens(
    reservedCostUsdmicro,
    walletState.data?.balance_usdmicro,
  );

  const offerCharge = (missing: number | null | undefined) => {
    onShortfall?.({
      config: dynamicForm.cleanValues(dynamicForm.getValues()),
      modelUuid: model.currentModel ?? "",
    });
    openWalletCharge(
      "insufficientBalance",
      missing ? String(missing) : undefined,
    );
  };

  /** Opens the charge flow with what is missing; `true` when the wallet is short. */
  const offerChargeWhenShort = async () => {
    if (!shortfallTokens && !isWalletInDebt(walletState.data?.balance_usdmicro))
      return false;
    // The cached balance may predate a top-up made in another tab.
    const { data: wallet } = await walletState.refetch();
    const balance = wallet?.balance_usdmicro;
    const missing = getShortfallTokens(reservedCostUsdmicro, balance);
    if (!missing && !isWalletInDebt(balance)) return false;
    offerCharge(missing);
    return true;
  };

  const handleFormSubmit: SubmitEventHandler<HTMLFormElement> = async (
    event,
  ) => {
    event.preventDefault();
    if (isSubmitDisabled) return;
    if (isModelLocked) {
      // A locked model is an invitation, not a dead end: show the plans that
      // unlock it.
      const modelName = model.modelState.data?.name;
      openPricingFeature({
        kind: "core",
        requiredModelNames: modelName ? [modelName] : [],
      });
      return;
    }
    // Everything that is wrong is said at once, the prompt in its own words, before any talk of money.
    const explainPrompt = () => {
      const isInvalid = isGenerationPromptInvalid({
        dynamicForm,
        isPromptFieldVisible,
        multiPrompt: dynamicForm.getValues("multi_prompt"),
        prompt: dynamicForm.getValues("prompt"),
      });
      if (!isInvalid) return false;
      dynamicForm.form.setError("prompt", {
        type: "required",
        message: t("pages.generation.studio.promptRequired"),
      });
      dynamicForm.form.setFocus("prompt");
      return true;
    };

    await dynamicForm.handleSubmit(
      async (data) => {
        if (explainPrompt()) return;
        // A subscription unlocks models, but generations are paid from the wallet
        // and the backend rejects one it cannot reserve in full.
        if (await offerChargeWhenShort()) return;
        try {
          await onSubmit(data, model.currentModel ?? "");
        } catch (error) {
          const isExplainedHere = isExplainedByForm(error);
          if (isExplainedHere) claimApiError(error);
          const explain = (description?: string) => {
            if (isExplainedHere) {
              toast.error(validationErrorTitle, { description });
            }
          };
          const wasHandled = await handleGenerationApplicationError({
            dynamicForm,
            error,
            // The field may sit in a closed panel, so say that something needs fixing.
            onFieldErrors: () => explain(),
            onUnmappedApplicationError: async (detail, code) => {
              if (code === INSUFFICIENT_BALANCE_ERROR_CODE) {
                // Other running generations hold part of the balance.
                offerCharge(shortfallTokens);
                return;
              }
              const messageKey = getGenerationErrorMessageKey(code);
              if (messageKey) {
                explain(t(messageKey));
                return;
              }
              // Without field errors the user would see nothing at all.
              explain(
                typeof detail === "string" && detail.trim()
                  ? detail
                  : t("common.requestRejected"),
              );
              await model.modelState.refetch();
            },
            validationFieldErrorMessage,
          });
          if (!wasHandled) {
            explain(t("common.fetchErrors.serverError"));
            throw error;
          }
        }
      },
      (errors) => {
        const { prompt: _explained, ...others } = errors;
        const isPromptExplained = explainPrompt();
        // A missing prompt also breaks the rules that offer something in its place. With words in it, is all well?
        const isOnlyPrompt =
          isPromptExplained &&
          dynamicForm.isComplete({
            ...dynamicForm.getValues(),
            prompt: "x".repeat(
              dynamicForm.getFieldMeta("prompt")?.property.minLength ??
                MIN_PROMPT_LENGTH,
            ),
          });
        if (isOnlyPrompt) return;
        showDynamicFormErrorsToast({
          errors: isPromptExplained ? others : errors,
          labelOf: (name) =>
            t(`common.dynamicConfig.fields.${name}`, {
              defaultValue: dynamicForm.getFieldMeta(name)?.title ?? name,
            }),
          properties: dynamicForm.properties,
          title: validationErrorTitle,
        });
      },
    )(event);
  };

  return {
    handleFormSubmit,
    isFormBusy,
    isModelLocked,
    isPromptFieldVisible,
    isSubmitDisabled,
    shortfallTokens,
  };
}
