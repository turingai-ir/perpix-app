import { OTPField as OTPFieldPrimitive } from "@base-ui/react/otp-field";
import { cn } from "@perpix/ui/lib/utils";

type OtpFieldProps = Omit<
  OTPFieldPrimitive.Root.Props,
  "validationType" | "normalizeValue" | "inputMode"
> & {
  /** The accessible name of each box, such as "digit 2 of 6"; the first one is named by the field's label. */
  slotLabel?: (position: number) => string;
  slotClassName?: string;
};

/** `۰۱۲` and `٠١٢` as `012`, and nothing that is not a digit. */
function toLatinDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/\D/g, "");
}

/** A one-time code, one box for each digit. Always left to right, and a pasted or suggested code fills it whole. Digits
 * of a Persian or Arabic keyboard are taken too. */
function OtpField({
  className,
  slotClassName,
  slotLabel,
  length,
  ...props
}: OtpFieldProps) {
  return (
    <OTPFieldPrimitive.Root
      data-slot="otp-field"
      dir="ltr"
      length={length}
      // The built-in filter only knows Latin digits and would drop the others without a word.
      validationType="none"
      normalizeValue={toLatinDigits}
      inputMode="numeric"
      className={cn("flex w-full gap-group", className)}
      {...props}
    >
      {Array.from({ length }, (_, index) => (
        <OTPFieldPrimitive.Input
          key={index}
          data-slot="otp-field-slot"
          aria-label={index > 0 ? slotLabel?.(index + 1) : undefined}
          className={cn(
            "h-touch-lg w-full min-w-0 flex-1 rounded-control border border-foreground/20 bg-card/80 text-center text-title-3 font-semibold text-foreground tabular-nums shadow-raised focus-ring transition-[background-color,border-color] duration-(--duration-press) outline-none focus:border-primary/60 focus:bg-card disabled:cursor-not-allowed disabled:opacity-55 aria-invalid:border-destructive motion-reduce:transition-none forced-colors:border-[ButtonText]",
            slotClassName,
          )}
        />
      ))}
    </OTPFieldPrimitive.Root>
  );
}

export { OtpField, type OtpFieldProps };
