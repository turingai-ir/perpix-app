import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { EyeIcon, EyeOffIcon, CircleXIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const inputVariants = cva(
  "flex h-9 w-full rounded-control border px-3 py-2 text-body text-foreground focus-ring transition-[background-color,border-color,box-shadow] duration-(--duration-press) outline-none placeholder:text-muted-foreground/75 disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none forced-colors:border-[ButtonText] pointer-coarse:h-touch pointer-coarse:text-base",
  {
    variants: {
      variant: {
        default:
          "border-foreground/20 bg-card/80 shadow-raised focus:border-primary/60 focus:bg-card",
        glass: "glass-flat border-glass-edge-light focus:bg-card/80",
      },
      size: {
        default: "",
        /* Compact, for dense tool surfaces; touch screens keep the 44px target. */
        sm: "h-8 px-3 text-footnote",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type InputProps = Omit<ComponentProps<typeof InputPrimitive>, "size"> &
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
  size = "default",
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
  style,
  ...props
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const generatedId = useId();
  const messageId = useId();
  const resolvedId = id ?? generatedId;

  const resolvedVariant = variant ?? "default";
  const isPassword = type === "password";
  const effectiveType = isPassword
    ? showPassword
      ? "text"
      : "password"
    : type;

  const hasStart = Boolean(startIcon);
  // Plain text in the start slot (e.g. "AI") is an addon, not an icon: it sets its own width, so the
  // input's start padding follows the measured text instead of the fixed icon gutter.
  const isTextAddon = typeof startIcon === "string";
  const startRef = useRef<HTMLSpanElement>(null);
  const [startWidth, setStartWidth] = useState(0);
  useLayoutEffect(() => {
    if (isTextAddon && startRef.current) {
      setStartWidth(startRef.current.offsetWidth);
    }
  }, [isTextAddon, startIcon]);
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
      data-size={size ?? "default"}
      data-invalid={error ? "" : undefined}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      aria-describedby={resolvedDescribedBy}
      type={effectiveType}
      value={value}
      disabled={disabled}
      required={required}
      style={
        isTextAddon && startWidth
          ? { paddingInlineStart: `calc(${startWidth}px + 1.25rem)`, ...style }
          : style
      }
      className={cn(
        inputVariants({ variant: resolvedVariant, size }),
        error && "border-destructive focus:border-destructive",
        hasStart && !isTextAddon && "ps-10",
        hasEnd && "pe-10",
        className,
      )}
      {...props}
    />
  );

  // The wrappers are always rendered and only become boxes when they hold something: adding one later (an error
  // or an end icon that appears while typing) would remount the input, losing focus and the typed value.
  const hasAdornment = hasStart || hasEnd || Boolean(clearable);
  const content = (
    <div
      dir={props.dir}
      className={
        hasAdornment ? "relative isolate flex w-full items-center" : "contents"
      }
    >
      {hasStart ? (
        <span
          ref={startRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute start-3 flex items-center justify-center [&_svg]:size-4",
            isTextAddon && "text-footnote font-medium whitespace-nowrap",
            error ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {isTextAddon ? <bdi>{startIcon}</bdi> : startIcon}
        </span>
      ) : null}

      {inputElement}

      {showClear ? (
        <button
          type="button"
          disabled={disabled}
          aria-label={clearLabel}
          onClick={(event) => {
            triggerHaptic("selection");
            // The button leaves with the value, so hand focus back to the field first.
            const input =
              event.currentTarget.parentElement?.querySelector("input");
            input?.focus();
            // An uncontrolled field holds its own text: empty it the way typing would, so onChange fires.
            if (input && value === undefined) {
              Object.getOwnPropertyDescriptor(
                HTMLInputElement.prototype,
                "value",
              )?.set?.call(input, "");
              input.dispatchEvent(new Event("input", { bubbles: true }));
            }
            onClear?.();
          }}
          {...iconAnimationProps(Boolean(disabled))}
          className="absolute end-3 flex pressable items-center justify-center rounded-full text-foreground/60 focus-ring transition-colors outline-none disabled:pointer-events-none disabled:opacity-45 pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch hover-capable:hover:text-foreground"
        >
          <CircleXIcon aria-hidden="true" className="size-5" />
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
          {...iconAnimationProps(Boolean(disabled))}
          className="absolute end-3 flex pressable items-center justify-center rounded-full text-muted-foreground focus-ring transition-colors outline-none disabled:pointer-events-none disabled:opacity-45 pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch hover-capable:hover:text-foreground"
        >
          {showPassword ? (
            <EyeOffIcon aria-hidden="true" className="size-4" />
          ) : (
            <EyeIcon aria-hidden="true" className="size-4" />
          )}
        </button>
      ) : endIcon ? (
        <span className="absolute end-3 flex items-center justify-center text-muted-foreground [&_svg]:size-4">
          {endIcon}
        </span>
      ) : null}
    </div>
  );

  return (
    <div
      className={hasFieldWrapper ? "flex w-full flex-col gap-1" : "contents"}
    >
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
            <span aria-hidden="true" className="ms-1 text-destructive">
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

export { Input, inputVariants, type InputProps };
