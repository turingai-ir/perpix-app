import { useState, type ComponentProps } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CheckIcon, CopyIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const typographyVariants = cva("m-0", {
  variants: {
    variant: {
      "large-title": "text-large-title font-bold",
      "title-1": "text-title-1 font-semibold",
      "title-2": "text-title-2 font-semibold",
      "title-3": "text-title-3 font-semibold",
      headline: "text-headline font-semibold",
      body: "text-body font-normal",
      subhead: "text-subhead font-normal",
      footnote: "text-footnote font-normal",
      caption: "text-caption font-normal",
    },
    tone: {
      default: "text-foreground forced-colors:text-[CanvasText]",
      muted: "text-muted-foreground",
      primary: "text-primary",
      success: "text-success",
      warning: "text-warning",
      destructive: "text-destructive",
      inherit: "text-inherit",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    },
    align: {
      start: "text-start",
      center: "text-center",
      end: "text-end",
    },
    lineClamp: {
      1: "line-clamp-1",
      2: "line-clamp-2",
      3: "line-clamp-3",
      4: "line-clamp-4",
    },
    decoration: {
      none: "no-underline",
      underline: "underline underline-offset-4",
      "line-through": "line-through",
    },
    wrap: {
      normal: "text-wrap",
      balance: "text-balance",
      pretty: "text-pretty",
      nowrap: "text-nowrap",
    },
  },
  defaultVariants: {
    variant: "body",
    tone: "default",
  },
});

type TypographyVariant = NonNullable<
  VariantProps<typeof typographyVariants>["variant"]
>;

const DEFAULT_TAG_MAP: Record<
  TypographyVariant,
  "h1" | "h2" | "h3" | "h4" | "p" | "span"
> = {
  "large-title": "h1",
  "title-1": "h1",
  "title-2": "h2",
  "title-3": "h3",
  headline: "h4",
  body: "p",
  subhead: "p",
  footnote: "p",
  caption: "span",
};

type TypographyProps = useRender.ComponentProps<"p"> &
  VariantProps<typeof typographyVariants> & {
    /** Truncates text to a single line with ellipsis */
    truncate?: boolean;
    /** Uses tabular numerals for aligned numbers, timers, and prices */
    numeric?: boolean;
    /** Applies the PerPix brand gradient fill to display headings */
    gradient?: boolean;
    /** Renders italicized text */
    italic?: boolean;
    /** Controls text selection (defaults to true for readable content) */
    selectable?: boolean;
  };

/**
 * Design-language typography component mapped to PerPix Apple HIG type roles,
 * semantic tones, logical RTL alignment, and Base UI `render` prop composition.
 */
function Typography({
  className,
  variant = "body",
  tone = "default",
  weight,
  align,
  lineClamp,
  decoration,
  wrap,
  truncate = false,
  numeric = false,
  gradient = false,
  italic = false,
  selectable = true,
  render,
  ...props
}: TypographyProps) {
  const resolvedVariant = variant ?? "body";
  const resolvedTone = tone ?? "default";
  const defaultTagName = DEFAULT_TAG_MAP[resolvedVariant];

  return useRender({
    defaultTagName,
    render,
    props: mergeProps<"p">(
      {
        "data-slot": "typography",
        "data-variant": resolvedVariant,
        "data-tone": resolvedTone,
        className: cn(
          typographyVariants({
            variant: resolvedVariant,
            tone: resolvedTone,
            weight,
            align,
            lineClamp,
            decoration,
            wrap,
          }),
          gradient &&
            "bg-linear-to-r from-magenta-brand via-violet-brand to-cyan-brand bg-clip-text text-transparent rtl:bg-linear-to-l forced-colors:bg-none forced-colors:text-[CanvasText]",
          /* An inline span would not cut its text. */
          truncate && "block truncate",
          numeric && "tabular-nums",
          italic && "italic",
          selectable ? "select-text" : "select-none",
          className,
        ),
      } as useRender.ComponentProps<"p">,
      props,
    ),
  });
}

type TypographyLeadProps = ComponentProps<"p">;

/**
 * Introductory lead paragraph for article/section openings.
 */
function TypographyLead({ className, ...props }: TypographyLeadProps) {
  return (
    <p
      data-slot="typography-lead"
      className={cn(
        "m-0 text-title-3 font-normal text-pretty text-muted-foreground select-text",
        className,
      )}
      {...props}
    />
  );
}

type TypographyBlockquoteProps = ComponentProps<"blockquote">;

/**
 * Semantic blockquote with a logical inline-start accent border.
 */
function TypographyBlockquote({
  className,
  ...props
}: TypographyBlockquoteProps) {
  return (
    <blockquote
      data-slot="typography-blockquote"
      className={cn(
        "m-0 border-s-2 border-primary/50 ps-4 text-body text-muted-foreground italic select-text",
        className,
      )}
      {...props}
    />
  );
}

const typographyListVariants = cva(
  "m-0 space-y-1 ps-5 text-body text-foreground select-text",
  {
    variants: {
      variant: {
        unordered: "list-disc",
        ordered: "list-decimal",
        none: "list-none ps-0",
      },
    },
    defaultVariants: {
      variant: "unordered",
    },
  },
);

type TypographyListProps = useRender.ComponentProps<"ul"> &
  VariantProps<typeof typographyListVariants>;

/**
 * RTL-safe ordered or unordered list with consistent vertical rhythm.
 */
function TypographyList({
  className,
  variant = "unordered",
  render,
  ...props
}: TypographyListProps) {
  const resolvedVariant = variant ?? "unordered";

  return useRender({
    defaultTagName: resolvedVariant === "ordered" ? "ol" : "ul",
    render,
    props: mergeProps<"ul">(
      {
        "data-slot": "typography-list",
        "data-variant": resolvedVariant,
        className: cn(
          typographyListVariants({ variant: resolvedVariant }),
          className,
        ),
      } as useRender.ComponentProps<"ul">,
      props,
    ),
  });
}

type TypographyCodeProps = ComponentProps<"code"> & {
  /** Adds an inline copy button using the element's text content or `copyText` */
  copyable?: boolean;
  /** Explicit text copied to clipboard when `copyable` is true */
  copyText?: string;
  /** Accessible label for the copy button */
  copyLabel?: string;
  /** Accessible label announced after copying */
  copiedLabel?: string;
  /** Callback fired after copying to clipboard */
  onCopy?: (value: string) => void;
};

/**
 * Inline code snippet with forced LTR direction, monospace styling, and optional copy button.
 */
function TypographyCode({
  className,
  dir = "ltr",
  copyable = false,
  copyText,
  copyLabel,
  copiedLabel,
  onCopy,
  children,
  ...props
}: TypographyCodeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const value = copyText ?? (typeof children === "string" ? children : "");
    if (!value) return;

    try {
      await navigator.clipboard?.writeText(value);
      triggerHaptic("selection");
      setCopied(true);
      onCopy?.(value);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  if (!copyable) {
    return (
      <code
        data-slot="typography-code"
        dir={dir}
        className={cn(
          "rounded-control bg-muted/80 px-2 py-1 font-mono text-footnote text-foreground select-text forced-colors:border forced-colors:border-[CanvasText]",
          className,
        )}
        {...props}
      >
        {children}
      </code>
    );
  }

  return (
    <span
      data-slot="typography-code-group"
      className="inline-flex max-w-full items-center gap-1 rounded-control bg-muted/80 py-1 ps-2 pe-1 forced-colors:border forced-colors:border-[CanvasText]"
    >
      <code
        data-slot="typography-code"
        dir={dir}
        className={cn(
          "truncate font-mono text-footnote text-foreground select-text",
          className,
        )}
        {...props}
      >
        {children}
      </code>
      <button
        type="button"
        aria-label={copied ? (copiedLabel ?? copyLabel) : copyLabel}
        onClick={handleCopy}
        {...iconAnimationProps()}
        className="relative inline-flex size-8 shrink-0 pressable items-center justify-center rounded-control text-muted-foreground focus-ring transition-colors duration-(--duration-tap) motion-reduce:transition-none pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch hover-capable:hover:bg-foreground/10 hover-capable:hover:text-foreground"
      >
        {copied ? (
          <CheckIcon className="size-4 text-success" aria-hidden="true" />
        ) : (
          <CopyIcon className="size-4" aria-hidden="true" />
        )}
      </button>
    </span>
  );
}

type TypographyKbdProps = ComponentProps<"kbd">;

/**
 * Keyboard shortcut keycap with forced LTR direction.
 */
function TypographyKbd({
  className,
  dir = "ltr",
  ...props
}: TypographyKbdProps) {
  return (
    <kbd
      data-slot="typography-kbd"
      dir={dir}
      className={cn(
        "inline-flex min-w-6 items-center justify-center rounded-control border border-border bg-muted/80 px-2 py-1 font-mono text-caption font-medium text-foreground shadow-raised select-none",
        className,
      )}
      {...props}
    />
  );
}

type TypographyMarkProps = ComponentProps<"mark">;

/**
 * Inline highlighted text using semantic selection tokens.
 */
function TypographyMark({ className, ...props }: TypographyMarkProps) {
  return (
    <mark
      data-slot="typography-mark"
      className={cn(
        "rounded-control bg-selection px-2 py-1 text-selection-foreground select-text",
        className,
      )}
      {...props}
    />
  );
}

export {
  Typography,
  TypographyBlockquote,
  TypographyCode,
  TypographyKbd,
  TypographyLead,
  TypographyList,
  TypographyMark,
  typographyListVariants,
  typographyVariants,
};
export type {
  TypographyBlockquoteProps,
  TypographyCodeProps,
  TypographyKbdProps,
  TypographyLeadProps,
  TypographyListProps,
  TypographyMarkProps,
  TypographyProps,
};
