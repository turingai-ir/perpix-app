import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
} from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { CircleXIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const MAX_AUTO_RESIZE_PX = 240;

const SURFACE_BASE_CLASSES =
  "rounded-control border transition-[background-color,border-color,box-shadow] duration-(--duration-press) motion-reduce:transition-none forced-colors:border-[ButtonText]";

const SURFACE_VARIANT_CLASSES = {
  default: "border-foreground/20 bg-card/80 shadow-raised",
  glass: "glass-flat border-glass-edge-light",
  /** No surface of its own, for a field inside a surface that already has one. */
  plain: "border-transparent bg-transparent",
} as const;

const textareaInputVariants = cva(
  "block w-full overscroll-contain text-start text-body leading-relaxed text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed pointer-coarse:text-base",
  {
    variants: {
      size: {
        sm: "min-h-12",
        default: "min-h-16",
        lg: "min-h-24",
      },
      resize: {
        none: "resize-none",
        vertical: "resize-y",
      },
    },
    defaultVariants: {
      size: "default",
      resize: "vertical",
    },
  },
);

const textareaVariants = cva(
  `${SURFACE_BASE_CLASSES} block w-full overscroll-contain px-4 py-3 text-start text-body leading-relaxed text-foreground focus-ring outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-55 pointer-coarse:text-base`,
  {
    variants: {
      variant: {
        default: `${SURFACE_VARIANT_CLASSES.default} focus:border-primary/60 focus:bg-card`,
        glass: `${SURFACE_VARIANT_CLASSES.glass} focus:bg-card/80`,
        plain: SURFACE_VARIANT_CLASSES.plain,
      },
      size: {
        sm: "min-h-12",
        default: "min-h-16",
        lg: "min-h-24",
      },
      resize: {
        none: "resize-none",
        vertical: "resize-y",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      resize: "vertical",
    },
  },
);

type TextareaProps = ComponentProps<"textarea"> &
  VariantProps<typeof textareaVariants> & {
    /** Automatically expands textarea height to fit content. Forces resize="none". */
    autoResize?: boolean;
    /** Whether to show a clear button in the top-end corner when text is present. */
    clearable?: boolean;
    /** Callback fired when the clear button is clicked. */
    onClear?: () => void;
    /** Accessible label for the clear button. Defaults to "پاک کردن". */
    clearLabel?: string;
    /** Whether to display a live character counter below the textarea. */
    showCount?: boolean;
    /** Locale used to format character counter numbers. Defaults to "fa-IR". */
    locale?: string;
    /** Visual error state. Sets destructive border and aria-invalid. */
    error?: boolean;
    /** Optional error message displayed beneath the textarea. */
    errorText?: string;
    /** Optional neutral helper guidance text displayed beneath the textarea when there is no error. */
    helperText?: string;
  };

function formatCharacterCount(
  current: number,
  maxLength: number | undefined,
  locale: string,
): string {
  const formattedCurrent = current.toLocaleString(locale);
  if (maxLength !== undefined) {
    return `${formattedCurrent} / ${maxLength.toLocaleString(locale)}`;
  }
  return formattedCurrent;
}

function Textarea({
  className,
  variant = "default",
  size,
  resize = "vertical",
  autoResize = false,
  clearable = false,
  onClear,
  clearLabel = "پاک کردن",
  showCount = false,
  locale = "fa-IR",
  error = false,
  errorText,
  helperText,
  value,
  defaultValue,
  maxLength,
  rows,
  disabled,
  readOnly,
  onChange,
  ref,
  id,
  name,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextareaProps) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const [uncontrolledLength, setUncontrolledLength] = useState(
    () => String(defaultValue ?? "").length,
  );
  const messageId = useId();
  const countId = useId();

  const resolvedVariant = variant ?? "default";
  const resolvedSize = size ?? "default";
  const resolvedResize = autoResize ? "none" : (resize ?? "vertical");

  const currentLength =
    value !== undefined ? String(value).length : uncontrolledLength;
  const showClear = Boolean(clearable && currentLength > 0 && !readOnly);
  const hasMessage = Boolean(errorText || helperText);
  const isOverLimit = maxLength !== undefined && currentLength > maxLength;

  const describedByIds = [
    ariaDescribedBy,
    hasMessage ? messageId : undefined,
    showCount ? countId : undefined,
  ].filter(Boolean);
  const resolvedDescribedBy =
    describedByIds.length > 0 ? describedByIds.join(" ") : undefined;

  useLayoutEffect(() => {
    const el = internalRef.current;
    // Without autoResize the height belongs to the user's resize handle: leave it alone.
    if (!el || !autoResize) return;

    const syncHeight = () => {
      el.style.height = "auto";
      const borderHeight = el.offsetHeight - el.clientHeight;
      const nextHeight = Math.min(
        el.scrollHeight + borderHeight,
        MAX_AUTO_RESIZE_PX,
      );
      el.style.height = `${nextHeight}px`;
    };

    syncHeight();

    if (typeof ResizeObserver === "undefined") return;
    let lastWidth = el.clientWidth;
    const ro = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width ?? el.clientWidth;
      if (nextWidth !== lastWidth) {
        lastWidth = nextWidth;
        syncHeight();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [autoResize, value, uncontrolledLength, resolvedSize, showClear]);

  // Drop the measured height only when autoResize is switched off.
  useLayoutEffect(() => {
    const el = internalRef.current;
    if (!el || !autoResize) return;
    return () => {
      el.style.height = "";
    };
  }, [autoResize]);

  const setRefs = (node: HTMLTextAreaElement | null) => {
    internalRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (value === undefined) {
      setUncontrolledLength(event.currentTarget.value.length);
    }
    onChange?.(event);
  };

  const handleClear = () => {
    triggerHaptic("selection");
    if (value === undefined && internalRef.current) {
      internalRef.current.value = "";
      setUncontrolledLength(0);
    }
    onClear?.();
    internalRef.current?.focus();
  };

  const isInvalid = error || isOverLimit;
  const autoResizeClasses = [
    autoResize && !size && "min-h-12",
    autoResize && "field-sizing-content max-h-60 overflow-y-auto",
  ];

  const resolvedInvalid = ariaInvalid ?? (isInvalid ? true : undefined);

  // The Field part ties the label, hint and error of a surrounding Field to it; alone it is a plain textarea.
  const textareaElement = (
    <FieldPrimitive.Control
      id={id}
      name={name}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      {...(resolvedInvalid === undefined
        ? {}
        : { "aria-invalid": resolvedInvalid })}
      {...(resolvedDescribedBy
        ? { "aria-describedby": resolvedDescribedBy }
        : {})}
      render={
        <textarea
          ref={setRefs}
          data-slot="textarea"
          data-variant={resolvedVariant}
          data-size={resolvedSize}
          {...(isInvalid ? { "data-invalid": "" } : {})}
          maxLength={maxLength}
          rows={rows ?? (autoResize ? 1 : undefined)}
          readOnly={readOnly}
          onChange={handleChange}
          className={
            clearable
              ? cn(
                  textareaInputVariants({
                    size: resolvedSize,
                    resize: resolvedResize,
                  }),
                  ...autoResizeClasses,
                  "min-w-0 flex-1 border-0 bg-transparent py-3 ps-4 shadow-none",
                  showClear ? "pe-1" : "pe-4",
                )
              : cn(
                  textareaVariants({
                    variant: resolvedVariant,
                    size: resolvedSize,
                    resize: resolvedResize,
                  }),
                  ...autoResizeClasses,
                  isInvalid && "border-destructive focus:border-destructive",
                  className,
                )
          }
          {...props}
        />
      }
    />
  );

  const fieldArea = !clearable ? (
    textareaElement
  ) : (
    <div
      data-slot="textarea-field"
      data-variant={resolvedVariant}
      data-invalid={isInvalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        SURFACE_BASE_CLASSES,
        SURFACE_VARIANT_CLASSES[resolvedVariant],
        "flex w-full items-stretch focus-within:border-primary/60 has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-ring",
        resolvedVariant === "default" && "focus-within:bg-card",
        resolvedVariant === "glass" && "focus-within:bg-card/80",
        disabled && "cursor-not-allowed opacity-55",
        isInvalid && "border-destructive focus-within:border-destructive",
        className,
      )}
    >
      {textareaElement}
      {showClear ? (
        <button
          type="button"
          disabled={disabled}
          aria-label={clearLabel}
          onClick={handleClear}
          {...iconAnimationProps(Boolean(disabled))}
          className="relative ms-1 me-3 mt-3 flex shrink-0 pressable items-center justify-center self-start rounded-full text-muted-foreground focus-ring transition-colors outline-none disabled:pointer-events-none pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch hover-capable:hover:text-foreground"
        >
          <CircleXIcon aria-hidden="true" className="size-4" />
        </button>
      ) : null}
    </div>
  );

  // Always wrapped, so a message that appears while typing does not remount the field.
  const hasFooter = hasMessage || Boolean(showCount);
  return (
    <div className={hasFooter ? "flex w-full flex-col gap-1" : "contents"}>
      {fieldArea}
      {hasFooter ? (
        <div className="flex items-start justify-between gap-group px-1">
          {errorText ? (
            <span
              id={messageId}
              role="alert"
              className="text-caption font-medium text-destructive"
            >
              {errorText}
            </span>
          ) : helperText ? (
            <span id={messageId} className="text-caption text-muted-foreground">
              {helperText}
            </span>
          ) : (
            <span />
          )}

          {showCount ? (
            <span
              id={countId}
              className={cn(
                "ms-auto shrink-0 text-caption tabular-nums",
                isOverLimit
                  ? "font-medium text-destructive"
                  : "text-muted-foreground",
              )}
            >
              {formatCharacterCount(currentLength, maxLength, locale)}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export { Textarea, textareaVariants, type TextareaProps };
