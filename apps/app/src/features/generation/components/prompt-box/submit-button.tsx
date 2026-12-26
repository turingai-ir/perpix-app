import type { FC } from "react";
import {
  LoaderCircleIcon,
  LockIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { Button } from "@perpix/ui/components/button";
import type { DynamicConfigForm } from "@/features/dynamic-config";
import { isGenerationPromptInvalid } from "@/features/generation/hooks/use-generation-form-submit";

export const PromptSubmitButton: FC<{
  disabled?: boolean;
  dynamicForm: DynamicConfigForm;
  isLoading?: boolean;
  promptRequired: boolean;
  label?: string;
  locked?: boolean;
}> = ({ disabled, dynamicForm, isLoading, promptRequired, label, locked }) => {
  const { t } = useAppTranslate();
  const prompt = dynamicForm.watch("prompt");
  const multiPrompt = dynamicForm.watch("multi_prompt");
  const isPromptInvalid = isGenerationPromptInvalid({
    dynamicForm,
    isPromptFieldVisible: promptRequired,
    multiPrompt,
    prompt,
  });
  const iconOnlyLabel = locked
    ? t("common.unlockWithSubscription")
    : t("pages.generation.image.promptBox.generate");

  return (
    <Button
      type="submit"
      variant="brand"
      shape="pill"
      size={label ? undefined : "icon-lg"}
      haptic="medium"
      className={
        label
          ? "group h-touch w-full shrink-0 gap-2 rounded-full px-5 font-semibold sm:w-auto sm:min-w-36"
          : "group h-touch min-h-touch w-touch min-w-touch shrink-0 rounded-full p-0"
      }
      disabled={disabled || (!locked && isPromptInvalid)}
      aria-label={!label ? iconOnlyLabel : undefined}
    >
      {label ? (
        <span>{locked ? t("common.unlockWithSubscription") : label}</span>
      ) : null}
      {isLoading && (
        <LoaderCircleIcon aria-hidden="true" className="size-5 animate-spin" />
      )}
      {!isLoading && locked && (
        <LockIcon aria-hidden="true" className="size-4" />
      )}
      {!isLoading && !locked && (
        <SparklesIcon aria-hidden="true" className="size-4" />
      )}
    </Button>
  );
};
