import { useState } from "react";
import { useController } from "react-hook-form";
import { Maximize2Icon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { Field, FieldError } from "@perpix/ui/components/field";
import { PromptComposerInput } from "@perpix/ui/components/prompt-composer";
import { Textarea } from "@perpix/ui/components/textarea";
import type { DynamicConfigForm } from "@/features/dynamic-config";
import { useAppTranslate } from "@/shared/hooks";

export function PromptInput({
  dynamicForm,
  label,
  placeholder,
  disabled,
}: {
  dynamicForm: DynamicConfigForm;
  label: string;
  placeholder: string;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const { field, fieldState } = useController({
    control: dynamicForm.control,
    name: "prompt",
  });
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const value = String(field.value ?? "");
  const change = (next: string) => {
    if (fieldState.error) dynamicForm.clearErrors("prompt");
    field.onChange(next);
  };

  return (
    <>
      <Field invalid={fieldState.invalid} className="relative gap-1">
        <PromptComposerInput
          ref={field.ref}
          name={field.name}
          value={value}
          disabled={disabled}
          aria-label={label}
          aria-invalid={fieldState.invalid || undefined}
          placeholder={placeholder}
          className="max-h-36 pe-12"
          onBlur={field.onBlur}
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          className="absolute end-0 top-0"
          aria-label={t("pages.generation.image.studio.expandPrompt")}
          onClick={() => {
            setDraft(value);
            setOpen(true);
          }}
        >
          <Maximize2Icon aria-hidden="true" />
        </Button>
        <FieldError className="px-2">{fieldState.error?.message}</FieldError>
      </Field>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          size="full"
          closeLabel={t("pages.generation.image.studio.closePromptEditor")}
          className="flex h-[min(42rem,calc(100dvh-2rem))] flex-col"
        >
          <DialogHeader>
            <DialogTitle>
              {t("pages.generation.image.studio.promptEditorTitle")}
            </DialogTitle>
            <DialogDescription>
              {t("pages.generation.image.studio.promptEditorDescription")}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={draft}
            aria-label={label}
            resize="none"
            placeholder={placeholder}
            className="min-h-0 flex-1"
            onChange={(event) => setDraft(event.target.value)}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="tinted"
              onClick={() => {
                change(draft);
                setOpen(false);
              }}
            >
              {t("pages.generation.image.studio.applyPrompt")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
