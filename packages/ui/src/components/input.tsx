import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { EyeIcon, EyeSlashIcon, XCircleIcon } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

const inputVariants = cva(
  "flex h-10 w-full rounded-control border px-3.5 py-2 text-body text-foreground focus-ring transition-[background-color,border-color,box-shadow] duration-(--duration-press) outline-none motion-reduce:transition-none placeholder:text-muted-foreground/75 disabled:cursor-not-allowed disabled:opacity-55 pointer-coarse:h-11 pointer-coarse:text-base forced-colors:border-[ButtonText]",
  {
    variants: {
      variant: {
        default:
          "border-foreground/20 bg-card/80 shadow-raised focus:border-primary/60 focus:bg-card",
        glass: "glass border-glass-edge-light focus:bg-card/80",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type InputProps = ComponentProps<typeof InputPrimitive> &
  VariantProps<typeof inputVariants> & {
    /** Optional field label rendered above the input and linked via htmlFor. */
    label?: ReactNode;
    /** Optional icon or element placed at the inline start of the input. */
    startIcon?: ReactNode;
    /** Optional icon or element placed at the inline end of the input. */
    endIcon?: ReactNode;
    /** Whether to show a clear button when text is present or when onClear is supplied. */
    clearable?: boolean;
    /** Callback fired when the clear button is clicked. */
    onClear?: () => void;
    /** Accessible label for the clear button. Defaults to "پاک کردن". */
    clearLabel?: string;
    /** Whether to show password reveal eye toggle when type="password". Defaults to true. */
    showPasswordToggle?: boolean;
    /** Accessible label when password is hidden. Defaults to "نمایش رمز". */
    showPasswordLabel?: string;
    /** Accessible label when password is visible. Defaults to "پنهان کردن رمز". */
    hidePasswordLabel?: string;
    /** Whether the input is in an invalid/error state. */
    error?: boolean;
    /** Optional error message displayed beneath the input. */
    errorText?: string;
    /** Optional neutral helper guidance text displayed beneath the input when there is no error. */
    helperText?: string;
  };

function Input({
  className,
  variant = "default",
  type = "text",
  id,
  label,
  required,
  startIcon,
  endIcon,
  clearable,
  onClear,
  clearLabel = "پاک کردن",
  showPasswordToggle = true,
  showPasswordLabel = "نمایش رمز",
  hidePasswordLabel = "پنهان کردن رمز",
  error = false,
  errorText,
  helperText,
  value,
  disabled,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const generatedId = useId();
  const messageId = useId();
  const resolvedId = id ?? generatedId;

  const resolvedVariant = variant ?? "default";
  const isPassword = type === "password";
  const effectiveType = isPassword ? (showPassword ? "text" : "password") : type;

  const hasStart = Boolean(startIcon);
  const showClear = Boolean(
    clearable && (value !== undefined ? String(value).length > 0 : true),
  );
  const hasPasswordToggle = isPassword && showPasswordToggle && !endIcon;
  const hasEnd = Boolean(endIcon || showClear || hasPasswordToggle);
  const hasMessage = Boolean(errorText || helperText);
  const hasFieldWrapper = Boolean(label || hasMessage);
  const resolvedDescribedBy = hasMessage
    ? ariaDescribedBy
      ? `${ariaDescribedBy} ${messageId}`
      : messageId
    : ariaDescribedBy;

  const inputElement = (
    <InputPrimitive
      id={resolvedId}
      data-slot="input"
      data-variant={resolvedVariant}
      data-invalid={error ? "" : undefined}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      aria-describedby={resolvedDescribedBy}
      type={effectiveType}
      value={value}
      disabled={disabled}
      required={required}
      className={cn(
        inputVariants({ variant: resolvedVariant }),
        error && "border-destructive focus:border-destructive",
        hasStart && "ps-10",
        hasEnd && "pe-10",
        className,
      )}
      {...props}
    />
  );

  const content =
    !hasStart && !hasEnd ? (
      inputElement
    ) : (
      <div className="relative isolate flex w-full items-center">
        {hasStart ? (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute start-3.5 flex items-center justify-center [&_svg]:size-4.5",
              error ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {startIcon}
          </span>
        ) : null}

        {inputElement}

        {showClear ? (
          <button
            type="button"
            disabled={disabled}
            aria-label={clearLabel}
            onClick={() => {
              triggerHaptic("selection");
              onClear?.();
            }}
            className="pressable absolute end-3 flex items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-ring outline-none disabled:pointer-events-none disabled:opacity-45 pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-11 pointer-coarse:before:min-w-11"
          >
            <XCircleIcon weight="fill" aria-hidden="true" className="size-4.5" />
          </button>
        ) : hasPasswordToggle ? (
          <button
            type="button"
            disabled={disabled}
            aria-label={showPassword ? hidePasswordLabel : showPasswordLabel}
            onClick={() => {
              triggerHaptic("selection");
              setShowPassword((prev) => !prev);
            }}
            className="pressable absolute end-3 flex items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-ring outline-none disabled:pointer-events-none disabled:opacity-45 pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-11 pointer-coarse:before:min-w-11"
          >
            {showPassword ? (
              <EyeSlashIcon aria-hidden="true" className="size-4.5" />
            ) : (
              <EyeIcon aria-hidden="true" className="size-4.5" />
            )}
          </button>
        ) : endIcon ? (
          <span className="absolute end-3 flex items-center justify-center text-muted-foreground [&_svg]:size-4.5">
            {endIcon}
          </span>
        ) : null}
      </div>
    );

  if (hasFieldWrapper) {
    return (
      <div className="flex w-full flex-col gap-1.5">
        {label ? (
          <label
            htmlFor={resolvedId}
            data-slot="input-label"
            className={cn(
              "ps-1 text-footnote font-medium text-foreground select-none",
              disabled && "opacity-55",
              error && "text-destructive",
            )}
          >
            {label}
            {required ? (
              <span aria-hidden="true" className="ms-0.5 text-destructive">
                *
              </span>
            ) : null}
          </label>
        ) : null}
        {content}
        {errorText ? (
          <span
            id={messageId}
            role="alert"
            className="ps-1 text-caption font-medium text-destructive"
          >
            {errorText}
          </span>
        ) : helperText ? (
          <span
            id={messageId}
            className="ps-1 text-caption text-muted-foreground"
          >
            {helperText}
          </span>
        ) : null}
      </div>
    );
  }

  return content;
}

export { Input, inputVariants, type InputProps };
