import { useId, type ReactNode } from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import {
  ArrowsHorizontalIcon,
  MinusIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

const numberFieldVariants = cva(
  "flex w-full items-center overflow-hidden rounded-control border transition-colors duration-(--duration-tap) focus-within:ring-2 focus-within:ring-primary/40 data-disabled:pointer-events-none data-disabled:opacity-55 forced-colors:border-[ButtonText]",
  {
    variants: {
      variant: {
        default:
          "border-foreground/20 bg-card/80 shadow-raised hover:border-foreground/30",
        glass: "glass border-glass-edge-light",
      },
      size: {
        sm: "h-8 text-footnote pointer-coarse:min-h-11",
        default: "h-10 text-body pointer-coarse:min-h-11",
        lg: "h-12 text-headline pointer-coarse:min-h-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type NumberFieldGroupProps = NumberFieldPrimitive.Group.Props &
  VariantProps<typeof numberFieldVariants> & {
    error?: boolean;
  };

function NumberFieldGroup({
  className,
  variant = "default",
  size = "default",
  error = false,
  ...props
}: NumberFieldGroupProps) {
  const resolvedVariant = variant ?? "default";

  return (
    <NumberFieldPrimitive.Group
      data-slot="number-field-group"
      data-variant={resolvedVariant}
      data-error={error ? "true" : undefined}
      className={cn(
        numberFieldVariants({ variant: resolvedVariant, size }),
        error && "border-destructive bg-destructive/8",
        className,
      )}
      {...props}
    />
  );
}

type NumberFieldInputProps = NumberFieldPrimitive.Input.Props;

function NumberFieldInput({ className, ...props }: NumberFieldInputProps) {
  return (
    <NumberFieldPrimitive.Input
      data-slot="number-field-input"
      className={cn(
        "min-w-0 flex-1 bg-transparent px-2.5 text-center font-medium tabular-nums text-foreground outline-none pointer-coarse:text-base",
        className,
      )}
      {...props}
    />
  );
}

type NumberFieldStepperProps = NumberFieldPrimitive.Decrement.Props & {
  haptic?: boolean;
};

function NumberFieldDecrement({
  className,
  haptic = true,
  onClick,
  children,
  ...props
}: NumberFieldStepperProps) {
  return (
    <NumberFieldPrimitive.Decrement
      data-slot="number-field-decrement"
      onClick={(event) => {
        if (haptic) triggerHaptic("selection");
        onClick?.(event);
      }}
      className={cn(
        "pressable focus-ring flex h-full w-9 shrink-0 cursor-default items-center justify-center border-e border-foreground/12 text-muted-foreground transition-colors outline-none select-none hover:bg-foreground/6 hover:text-foreground pointer-coarse:min-w-11 disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children ?? <MinusIcon aria-hidden="true" />}
    </NumberFieldPrimitive.Decrement>
  );
}

function NumberFieldIncrement({
  className,
  haptic = true,
  onClick,
  children,
  ...props
}: NumberFieldStepperProps) {
  return (
    <NumberFieldPrimitive.Increment
      data-slot="number-field-increment"
      onClick={(event) => {
        if (haptic) triggerHaptic("selection");
        onClick?.(event);
      }}
      className={cn(
        "pressable focus-ring flex h-full w-9 shrink-0 cursor-default items-center justify-center border-s border-foreground/12 text-muted-foreground transition-colors outline-none select-none hover:bg-foreground/6 hover:text-foreground pointer-coarse:min-w-11 disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children ?? <PlusIcon aria-hidden="true" />}
    </NumberFieldPrimitive.Increment>
  );
}

type NumberFieldScrubAreaProps = NumberFieldPrimitive.ScrubArea.Props;

function NumberFieldScrubArea({
  className,
  children,
  ...props
}: NumberFieldScrubAreaProps) {
  return (
    <NumberFieldPrimitive.ScrubArea
      data-slot="number-field-scrub"
      className={cn(
        "inline-flex cursor-ew-resize items-center gap-1.5 text-footnote font-medium text-muted-foreground select-none",
        className,
      )}
      {...props}
    >
      {children}
      <NumberFieldPrimitive.ScrubAreaCursor className="drop-shadow-sm">
        <ArrowsHorizontalIcon
          className="size-4 text-primary"
          aria-hidden="true"
        />
      </NumberFieldPrimitive.ScrubAreaCursor>
    </NumberFieldPrimitive.ScrubArea>
  );
}

type NumberFieldProps = NumberFieldPrimitive.Root.Props &
  VariantProps<typeof numberFieldVariants> & {
    /** Optional field label rendered above the control (doubles as scrub handle when `scrub` is true) */
    label?: ReactNode;
    /** Optional unit suffix displayed beside the input (e.g. `"px"`, `"%"`, `"°"`) */
    unit?: ReactNode;
    /** Enables Figma-style horizontal drag scrubbing on the label */
    scrub?: boolean;
    /** Visual error state */
    error?: boolean;
    /** Localized validation error message */
    errorText?: ReactNode;
    /** Localized helper guidance */
    helperText?: ReactNode;
    /** Localized `aria-label` for the decrement button */
    decrementLabel?: string;
    /** Localized `aria-label` for the increment button */
    incrementLabel?: string;
    /** Triggers selection haptic feedback on step changes (defaults to true) */
    haptic?: boolean;
  };

/**
 * Precision numeric stepper & scrubbable studio input built on Base UI `NumberField`.
 */
function NumberField({
  className,
  variant = "default",
  size = "default",
  label,
  unit,
  scrub = false,
  error = false,
  errorText,
  helperText,
  decrementLabel,
  incrementLabel,
  haptic = true,
  id,
  children,
  ...props
}: NumberFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasError = error || Boolean(errorText);

  if (children) {
    return (
      <NumberFieldPrimitive.Root
        data-slot="number-field"
        className={cn("flex w-full flex-col gap-1.5", className)}
        {...props}
      >
        {children}
      </NumberFieldPrimitive.Root>
    );
  }

  return (
    <NumberFieldPrimitive.Root
      data-slot="number-field"
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {label ? (
        scrub ? (
          <NumberFieldScrubArea>
            <label
              htmlFor={inputId}
              className="cursor-ew-resize text-footnote font-medium text-foreground"
            >
              {label}
            </label>
          </NumberFieldScrubArea>
        ) : (
          <label
            htmlFor={inputId}
            className="text-footnote font-medium text-foreground"
          >
            {label}
          </label>
        )
      ) : null}

      <NumberFieldGroup variant={variant} size={size} error={hasError}>
        <NumberFieldDecrement
          aria-label={decrementLabel}
          haptic={haptic}
        />
        <div className="flex min-w-0 flex-1 items-center">
          <NumberFieldInput
            id={inputId}
            aria-invalid={hasError ? true : undefined}
          />
          {unit ? (
            <span
              data-slot="number-field-unit"
              className="pe-2.5 text-caption text-muted-foreground select-none"
            >
              {unit}
            </span>
          ) : null}
        </div>
        <NumberFieldIncrement
          aria-label={incrementLabel}
          haptic={haptic}
        />
      </NumberFieldGroup>

      {errorText ? (
        <p
          data-slot="number-field-error"
          className="m-0 text-footnote text-destructive"
        >
          {errorText}
        </p>
      ) : helperText ? (
        <p
          data-slot="number-field-helper"
          className="m-0 text-footnote text-muted-foreground"
        >
          {helperText}
        </p>
      ) : null}
    </NumberFieldPrimitive.Root>
  );
}

export {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
  numberFieldVariants,
};
export type {
  NumberFieldGroupProps,
  NumberFieldInputProps,
  NumberFieldProps,
  NumberFieldScrubAreaProps,
  NumberFieldStepperProps,
};
