import type { ComponentProps, ReactNode } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { SparklesIcon } from "@animateicons/react/lucide";
import { Button, type ButtonProps } from "@perpix/ui/components/button";
import { Textarea, type TextareaProps } from "@perpix/ui/components/textarea";
import { cn } from "@perpix/ui/lib/utils";

const promptComposerVariants = cva(
  "relative flex w-full flex-col gap-group rounded-overlay p-inset-sm text-foreground transition-[background-color,border-color,box-shadow] duration-(--duration-press) has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-ring motion-reduce:transition-none sm:rounded-panel sm:p-inset forced-colors:border forced-colors:border-[CanvasText]",
  {
    variants: {
      variant: {
        // The thick material: a conversation scrolls right behind the words being typed.
        glass: "glass-thick",
        flat: "border glass-flat border-border",
      },
    },
    defaultVariants: {
      variant: "glass",
    },
  },
);

type PromptComposerProps = useRender.ComponentProps<"div"> &
  VariantProps<typeof promptComposerVariants> & {
    /** Marks the composer as busy (e.g. while generating) and sets `aria-busy`. */
    busy?: boolean;
  };

/**
 * Mobile-first Liquid Glass composer container for AI prompt workflows.
 * Sets `data-glass` so nested controls stay plain per the no-glass-on-glass rule.
 */
function PromptComposer({
  className,
  variant = "glass",
  busy = false,
  render,
  ...props
}: PromptComposerProps) {
  const resolvedVariant = variant ?? "glass";

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        "data-slot": "prompt-composer",
        "data-variant": resolvedVariant,
        "data-glass": "",
        "data-busy": busy ? "" : undefined,
        "aria-busy": busy ? "true" : undefined,
        className: cn(
          promptComposerVariants({ variant: resolvedVariant }),
          className,
        ),
      } as useRender.ComponentProps<"div">,
      props,
    ),
  });
}

type PromptComposerAttachmentsProps = ComponentProps<"div">;

/**
 * Horizontal snap-scrolling strip for reference media thumbnails or attachment pills.
 */
function PromptComposerAttachments({
  className,
  ...props
}: PromptComposerAttachmentsProps) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="group"
      data-slot="prompt-composer-attachments"
      className={cn(
        "flex w-full snap-x snap-mandatory [scrollbar-width:none] items-center gap-group overflow-x-auto overscroll-x-contain pb-1 [&::-webkit-scrollbar]:hidden [&>*]:shrink-0 [&>*]:snap-start",
        className,
      )}
      {...props}
    />
  );
}

type PromptComposerParamsProps = ComponentProps<"div">;

/**
 * Horizontal strip for generation parameter chips (ratio, resolution, duration).
 * No scroll snap: chips that arrive later would pull the strip along to the one it had snapped to.
 */
function PromptComposerParams({
  className,
  ...props
}: PromptComposerParamsProps) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="group"
      data-slot="prompt-composer-params"
      className={cn(
        "flex w-full [scrollbar-width:none] items-center gap-group overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden [&>*]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

type PromptComposerInputProps = Omit<TextareaProps, "variant">;

/**
 * Auto-resizing prompt input tailored for the composer surface without duplicate chrome or scrollbars.
 */
function PromptComposerInput({
  className,
  autoResize = true,
  enterKeyHint = "send",
  clearable = false,
  ...props
}: PromptComposerInputProps) {
  return (
    <div
      data-slot="prompt-composer-input"
      className="w-full min-w-0 [&_textarea]:[scrollbar-width:none] [&_textarea::-webkit-scrollbar]:hidden"
    >
      <Textarea
        variant="plain"
        autoResize={autoResize}
        enterKeyHint={enterKeyHint}
        clearable={clearable}
        className={cn(
          "border-0 bg-transparent shadow-none",
          clearable
            ? "focus-within:bg-transparent has-[textarea:focus-visible]:outline-none"
            : "px-2 py-2 focus:bg-transparent focus-visible:outline-none",
          className,
        )}
        {...props}
      />
    </div>
  );
}

type PromptComposerActionsProps = ComponentProps<"div">;

/**
 * Bottom action row holding leading utility controls and the trailing submit control.
 */
function PromptComposerActions({
  className,
  ...props
}: PromptComposerActionsProps) {
  return (
    <div
      data-slot="prompt-composer-actions"
      className={cn(
        "flex w-full flex-wrap items-center justify-between gap-group",
        className,
      )}
      {...props}
    />
  );
}

type PromptComposerSubmitProps = ButtonProps & {
  /** Optional inline credit/cost indicator displayed alongside the submit label. */
  cost?: ReactNode;
};

/**
 * Primary AI generation submit button using `Button variant="brand"` and `SparklesIcon`.
 */
function PromptComposerSubmit({
  className,
  variant = "brand",
  type = "submit",
  loading = false,
  cost,
  children,
  ...props
}: PromptComposerSubmitProps) {
  return (
    <Button
      data-slot="prompt-composer-submit"
      variant={variant}
      type={type}
      loading={loading}
      className={cn("ms-auto min-h-touch", className)}
      {...props}
    >
      {!loading ? (
        <SparklesIcon aria-hidden="true" className="size-4 shrink-0" />
      ) : null}
      {children}
      {!loading && cost !== undefined && cost !== null ? (
        <span
          data-slot="prompt-composer-cost"
          className="inline-flex items-center rounded-full bg-current/15 px-2 text-caption font-medium tabular-nums"
        >
          {cost}
        </span>
      ) : null}
    </Button>
  );
}

export {
  PromptComposer,
  PromptComposerActions,
  PromptComposerAttachments,
  PromptComposerInput,
  PromptComposerParams,
  PromptComposerSubmit,
  // oxlint-disable-next-line react/only-export-components
  promptComposerVariants,
  type PromptComposerActionsProps,
  type PromptComposerAttachmentsProps,
  type PromptComposerInputProps,
  type PromptComposerParamsProps,
  type PromptComposerProps,
  type PromptComposerSubmitProps,
};
