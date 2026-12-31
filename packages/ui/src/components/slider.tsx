import { useEffect, useState } from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import {
  DirectionProvider,
  useDirection,
} from "@base-ui/react/direction-provider";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

const sliderTrackVariants = cva(
  "relative h-2 w-full grow overflow-hidden rounded-full border forced-colors:border-[ButtonText] pointer-coarse:h-2",
  {
    variants: {
      variant: {
        default: "border-foreground/25 bg-foreground/20",
        glass: "border-foreground/20 bg-foreground/15 shadow-raised",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type SliderProps = SliderPrimitive.Root.Props &
  VariantProps<typeof sliderTrackVariants> & {
    /** Optional direction override; defaults to DirectionProvider context or document direction. */
    dir?: "ltr" | "rtl";
    /** Whether to render a floating bubble with current value above each thumb. */
    showValueBubble?: boolean;
    /** Says the value in words, in the bubble and to screen readers. */
    formatValue?: (value: number) => string;
    /** Visual error state. Highlights track/indicator in destructive color. */
    error?: boolean;
    /** Whether to trigger tactile haptic vibration on value changes. Defaults to true. */
    haptic?: boolean;
  };

function SliderInner({
  dir,
  className,
  variant = "default",
  showValueBubble = false,
  formatValue,
  error = false,
  haptic = true,
  onValueChange,
  value,
  defaultValue,
  disabled,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps) {
  const [internalValue, setInternalValue] = useState<
    number | readonly number[]
  >(() => value ?? defaultValue ?? props.min ?? 0);

  const resolvedVariant = variant ?? "default";
  const activeValue = value !== undefined ? value : internalValue;
  const thumbValues = Array.isArray(activeValue)
    ? activeValue
    : [typeof activeValue === "number" ? activeValue : (props.min ?? 0)];

  const handleValueChange: SliderPrimitive.Root.Props["onValueChange"] = (
    val,
    event,
  ) => {
    setInternalValue(val);
    if (haptic) triggerHaptic("selection");
    onValueChange?.(val, event);
  };

  return (
    <SliderPrimitive.Root
      dir={dir}
      data-slot="slider"
      data-variant={resolvedVariant}
      data-error={error ? "" : undefined}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      onValueChange={handleValueChange}
      className={cn(
        "relative flex w-full touch-none items-center py-2 select-none data-disabled:pointer-events-none data-disabled:opacity-55",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="relative flex w-full items-center"
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className={cn(
            sliderTrackVariants({ variant: resolvedVariant }),
            error && "border-destructive bg-destructive/15",
          )}
        >
          <SliderPrimitive.Indicator
            data-slot="slider-indicator"
            className={cn(
              "h-full rounded-full forced-colors:bg-[Highlight]",
              error ? "bg-destructive" : "bg-primary",
            )}
          />
        </SliderPrimitive.Track>

        {thumbValues.map((thumbVal, index) => {
          const bubbleText = formatValue
            ? formatValue(thumbVal)
            : String(thumbVal);

          return (
            <SliderPrimitive.Thumb
              key={index}
              index={index}
              data-slot="slider-thumb"
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              getAriaValueText={
                formatValue ? (_, thumb) => formatValue(thumb) : undefined
              }
              className="relative block size-5 pressable cursor-grab rounded-full border border-foreground/15 bg-night-foreground shadow-raised focus-ring transition-transform duration-(--duration-press) ease-(--ease-spring) active:cursor-grabbing motion-reduce:transition-none dark:border-glass-edge-light forced-colors:bg-[ButtonText] pointer-coarse:size-7 pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch pointer-coarse:before:content-[''] data-disabled:cursor-not-allowed data-disabled:hover:scale-100 hover-capable:hover:scale-105"
            >
              {showValueBubble ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute start-1/2 -top-8 rounded-control bg-night px-2 py-1 text-caption font-semibold whitespace-nowrap text-night-foreground shadow-overlay ltr:-translate-x-1/2 rtl:translate-x-1/2"
                >
                  {bubbleText}
                </span>
              ) : null}
            </SliderPrimitive.Thumb>
          );
        })}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

function Slider({ dir, ...props }: SliderProps) {
  const contextDir = useDirection();
  const [docDir, setDocDir] = useState<"ltr" | "rtl">(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.dir === "ltr" ? "ltr" : "rtl";
    }
    return "rtl";
  });

  useEffect(() => {
    if (typeof document === "undefined") return;
    const update = () => {
      const current = document.documentElement.dir === "ltr" ? "ltr" : "rtl";
      setDocDir(current);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dir"],
    });
    return () => observer.disconnect();
  }, []);

  const effectiveDir = dir ?? (contextDir || docDir);

  if (effectiveDir && effectiveDir !== contextDir) {
    return (
      <DirectionProvider direction={effectiveDir}>
        <SliderInner dir={effectiveDir} {...props} />
      </DirectionProvider>
    );
  }

  return <SliderInner dir={effectiveDir} {...props} />;
}

export { Slider, sliderTrackVariants, type SliderProps };
