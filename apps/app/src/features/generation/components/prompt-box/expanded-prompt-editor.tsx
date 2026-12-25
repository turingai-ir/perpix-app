import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Maximize2Icon, XIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { useAppTranslate } from "@/shared/hooks";
import { cn } from "@/shared/lib/utils";

export function ExpandedPromptEditor({
  className,
  disabled,
  onChange,
  placeholder,
  ref,
  textareaLabel,
  value,
  ...textareaProps
}: Omit<ComponentProps<"textarea">, "onChange" | "value"> & {
  onChange: (value: string) => void;
  placeholder: string;
  textareaLabel: string;
  value: string;
}) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 112)}px`;
  }, [value]);

  return (
    <>
      <div className="relative min-w-0 flex-1 pe-11">
        <textarea
          {...textareaProps}
          ref={(node) => {
            textareaRef.current = node;
            if (typeof ref === "function") return ref(node);
            if (ref) ref.current = node;
          }}
          value={value}
          rows={textareaProps.rows ?? 2}
          wrap={textareaProps.wrap ?? "soft"}
          disabled={disabled}
          aria-label={textareaProps["aria-label"] ?? textareaLabel}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            textareaProps.onKeyDown?.(event);
            if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          className={cn(
            "block min-h-14 w-full resize-none overflow-hidden border-none bg-transparent px-1 py-2 text-base leading-7 wrap-anywhere outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          placeholder={placeholder}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          disabled={disabled}
          className="absolute end-0 top-1"
          aria-label={t("pages.generation.image.studio.expandPrompt")}
          onClick={() => {
            setDraft(value);
            setOpen(true);
          }}
        >
          <Maximize2Icon aria-hidden="true" />
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          size="full"
          className="flex h-[min(42rem,calc(100dvh-2rem))] max-w-4xl flex-col sm:max-w-4xl"
        >
          <DialogHeader className="relative pe-12">
            <DialogTitle>
              {t("pages.generation.image.studio.promptEditorTitle")}
            </DialogTitle>
            <DialogDescription>
              {t("pages.generation.image.studio.promptEditorDescription")}
            </DialogDescription>
            <DialogClose
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  className="absolute end-0 top-0 rounded-full hover:bg-muted"
                  aria-label={t(
                    "pages.generation.image.studio.closePromptEditor",
                  )}
                />
              }
            >
              <XIcon aria-hidden="true" />
            </DialogClose>
          </DialogHeader>
          <textarea
            value={draft}
            aria-label={textareaLabel}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={placeholder}
            className="min-h-0 flex-1 resize-none rounded-xl border border-border bg-muted/20 p-4 text-base leading-8 outline-none focus-visible:border-primary focus-visible:ring-2"
          />
          <DialogFooter className="bg-transparent p-0 pt-4">
            <Button
              variant="tinted"
              type="button"
              onClick={() => {
                onChange(draft);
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
