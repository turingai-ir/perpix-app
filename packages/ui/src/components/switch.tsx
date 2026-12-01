import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

const switchVariants = cva(
  "peer relative inline-flex shrink-0 pressable cursor-pointer items-center rounded-full border p-0 align-middle focus-ring transition-[background-color,border-color,opacity,transform] duration-(--duration-press) ease-(--ease-spring) disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none forced-colors:border-[ButtonText] pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch pointer-coarse:before:content-[''] data-checked:border-primary data-checked:bg-primary data-checked:shadow-raised forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] data-disabled:cursor-not-allowed data-disabled:opacity-55",
  {
    variants: {
      variant: {
        default: "border-foreground/30 bg-foreground/25",
        glass: "border-foreground/25 bg-foreground/18 shadow-raised",
      },
      size: {
        sm: "h-5 w-9 pointer-coarse:h-7 pointer-coarse:w-13",
        default: "h-6 w-11 pointer-coarse:h-7 pointer-coarse:w-13",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const switchThumbVariants = cva(
  "pointer-events-none m-px block rounded-full border border-foreground/12 bg-night-foreground shadow-raised ring-0 transition-transform duration-(--duration-press) ease-(--ease-spring) motion-reduce:transition-none dark:border-glass-edge-light forced-colors:bg-[ButtonText]",
  {
    variants: {
      size: {
        sm: "size-4 pointer-coarse:size-6 data-checked:translate-x-4 rtl:data-checked:-translate-x-4 pointer-coarse:data-checked:translate-x-6 rtl:pointer-coarse:data-checked:-translate-x-6",
        default:
          "size-5 pointer-coarse:size-6 data-checked:translate-x-5 rtl:data-checked:-translate-x-5 pointer-coarse:data-checked:translate-x-6 rtl:pointer-coarse:data-checked:-translate-x-6",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

type SwitchProps = SwitchPrimitive.Root.Props &
  VariantProps<typeof switchVariants> & {
    /** Visual error state. Sets destructive border and aria-invalid. */
    error?: boolean;
    /** Whether to trigger tactile haptic vibration on toggle. Defaults to true. */
    haptic?: boolean;
  };

function Switch({
  className,
  variant = "default",
  size = "default",
  error = false,
  haptic = true,
  onCheckedChange,
  "aria-invalid": ariaInvalid,
  ...props
}: SwitchProps) {
  const resolvedVariant = variant ?? "default";
  const resolvedSize = size ?? "default";

  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-variant={resolvedVariant}
      data-error={error ? "" : undefined}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      onCheckedChange={(checked, event) => {
        if (haptic) triggerHaptic("selection");
        onCheckedChange?.(checked, event);
      }}
      className={cn(
        switchVariants({ variant: resolvedVariant, size: resolvedSize }),
        error &&
          "border-destructive bg-destructive/15 data-checked:border-destructive",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={switchThumbVariants({ size: resolvedSize })}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch, switchVariants, type SwitchProps };
