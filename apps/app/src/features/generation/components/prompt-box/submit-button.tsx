import type { FC } from "react";
import {
  ArrowUpIcon,
  LoaderCircleIcon,
  LockIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { Button } from "@perpix/ui/components/button";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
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

  return (
    <Button
      type="submit"
      variant="brand"
      className={
        label
          ? "group h-touch w-full shrink-0 gap-2 rounded-xl px-5 font-semibold sm:w-auto sm:min-w-36"
          : "group flex h-8! w-8! cursor-pointer items-center justify-center rounded-full p-0!"
      }
      disabled={disabled || (!locked && isPromptInvalid)}
      aria-label={
        locked && !label ? t("common.unlockWithSubscription") : undefined
      }
      onClick={() => triggerHaptic("medium")}
    >
      {label ? (
        <span>{locked ? t("common.unlockWithSubscription") : label}</span>
      ) : null}
      {isLoading && (
        <LoaderCircleIcon
          aria-hidden={label ? true : undefined}
          className="h-5! w-5! animate-spin"
        />
      )}
      {!isLoading && locked && (
        <LockIcon aria-hidden="true" className="size-4" />
      )}
      {!isLoading && !locked && label && (
        <SparklesIcon aria-hidden="true" className="size-4" />
      )}
      {!isLoading && !locked && !label && (
        <ArrowUpIcon className="h-5! w-5! transition-transform duration-100 ease-out group-hover:rotate-90" />
      )}
    </Button>
  );
};
