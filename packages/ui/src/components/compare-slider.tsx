import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useDirection } from "@base-ui/react/direction-provider";
import { MoveHorizontalIcon } from "@animateicons/react/lucide";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

type CompareSliderProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "value" | "defaultValue" | "onChange"
> & {
  /** Source URL for the "before" image shown on the start side. */
  beforeSrc: string;
  /** Source URL for the "after" image shown on the end side. */
  afterSrc: string;
  /** Accessible alt text for the "before" image. */
  beforeAlt: string;
  /** Accessible alt text for the "after" image. */
  afterAlt: string;
  /** Optional floating pill label over the "before" image. */
  beforeLabel?: ReactNode;
  /** Optional floating pill label over the "after" image. */
  afterLabel?: ReactNode;
  /** Controlled split position from 0 to 100. */
  value?: number;
  /** Initial uncontrolled split position from 0 to 100. Defaults to 50. */
  defaultValue?: number;
  /** Callback fired whenever the split position changes. */
  onValueChange?: (value: number) => void;
  /** Required accessible name for the slider handle. */
  label: string;
  /** Aspect ratio utility class for the container. Defaults to "aspect-square". */
  aspectClassName?: string;
  /** Optional direction override; inherits DirectionProvider or computed direction. */
  dir?: "ltr" | "rtl";
};

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return 50;
  return Math.min(max, Math.max(min, value));
}

function getIsRtl(el: HTMLElement | null, fallbackDir: "ltr" | "rtl"): boolean {
  if (el && typeof window !== "undefined") {
    return window.getComputedStyle(el).direction === "rtl";
  }
  return fallbackDir === "rtl";
}

function getPositionFromClientX(
  clientX: number,
  rect: DOMRect,
  isRtl: boolean,
): number {
  if (rect.width <= 0) return 50;
  const ratio = isRtl
    ? (rect.right - clientX) / rect.width
    : (clientX - rect.left) / rect.width;
  return clamp(ratio * 100, 0, 100);
}

function CompareSlider({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeLabel,
  afterLabel,
  value,
  defaultValue = 50,
  onValueChange,
  label,
  aspectClassName = "aspect-square",
  dir,
  className,
  ...props
}: CompareSliderProps) {
  const contextDir = useDirection();
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastHapticStepRef = useRef<number | null>(null);
  const [domDir, setDomDir] = useState<"ltr" | "rtl" | null>(null);
  const [internalValue, setInternalValue] = useState<number>(() =>
    clamp(defaultValue, 0, 100),
  );

  const isControlled = value !== undefined;
  const position = clamp(isControlled ? value : internalValue, 0, 100);
  const fallbackDir: "ltr" | "rtl" = dir ?? (contextDir || "ltr");
  const isRtl = dir ? dir === "rtl" : (domDir ?? contextDir) === "rtl";

  useEffect(() => {
    const el = containerRef.current;
    if (!el || dir) return;
    const computed =
      window.getComputedStyle(el).direction === "rtl" ? "rtl" : "ltr";
    setDomDir(computed);
  }, [dir, contextDir]);

  const commitValue = (next: number, emitHaptic: boolean) => {
    const clamped = clamp(next, 0, 100);
    if (!isControlled) {
      setInternalValue(clamped);
    }
    if (emitHaptic) {
      const rounded = Math.round(clamped);
      if (lastHapticStepRef.current !== rounded) {
        lastHapticStepRef.current = rounded;
        triggerHaptic("selection");
      }
    }
    onValueChange?.(clamped);
  };

  const updateFromPointer = (clientX: number, emitHaptic: boolean) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nextIsRtl = dir ? dir === "rtl" : getIsRtl(el, fallbackDir);
    commitValue(getPositionFromClientX(clientX, rect, nextIsRtl), emitHaptic);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateFromPointer(event.clientX, false);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromPointer(event.clientX, true);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 1;
    const nextIsRtl = dir
      ? dir === "rtl"
      : getIsRtl(containerRef.current, fallbackDir);
    let next: number | null = null;

    if (event.key === "ArrowRight") {
      next = nextIsRtl ? position - step : position + step;
    } else if (event.key === "ArrowLeft") {
      next = nextIsRtl ? position + step : position - step;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = 100;
    }

    if (next === null) return;
    event.preventDefault();
    commitValue(next, true);
  };

  const clipAmount = 100 - position;
  const overlayStyle: CSSProperties = {
    clipPath: isRtl
      ? `inset(0 0 0 ${clipAmount}%)`
      : `inset(0 ${clipAmount}% 0 0)`,
  };
  const anchorStyle: CSSProperties = {
    insetInlineStart: `${position}%`,
  };

  return (
    <div
      ref={containerRef}
      dir={dir}
      data-slot="compare-slider"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className={cn(
        "relative w-full touch-none overflow-hidden rounded-card bg-card select-none",
        aspectClassName,
        className,
      )}
      {...props}
    >
      <img
        src={afterSrc}
        alt={afterAlt}
        draggable={false}
        data-slot="compare-slider-after"
        className="pointer-events-none absolute inset-0 size-full object-cover select-none"
      />

      {afterLabel ? (
        <span
          data-slot="compare-slider-after-label"
          className="glass-clear pointer-events-none absolute end-3 top-3 inline-flex items-center rounded-full px-3 py-1 text-caption font-semibold select-none backdrop-filter-none!"
        >
          {afterLabel}
        </span>
      ) : null}

      <div
        data-slot="compare-slider-overlay"
        style={overlayStyle}
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        <img
          src={beforeSrc}
          alt={beforeAlt}
          draggable={false}
          data-slot="compare-slider-before"
          className="pointer-events-none size-full object-cover select-none"
        />

        {beforeLabel ? (
          <span
            data-slot="compare-slider-before-label"
            className="glass-clear pointer-events-none absolute start-3 top-3 inline-flex items-center rounded-full px-3 py-1 text-caption font-semibold select-none backdrop-filter-none!"
          >
            {beforeLabel}
          </span>
        ) : null}
      </div>

      <div
        aria-hidden="true"
        data-slot="compare-slider-divider"
        style={anchorStyle}
        className="pointer-events-none absolute inset-y-0 z-20 w-[2px] bg-night-foreground/90 shadow-raised ltr:-translate-x-1/2 rtl:translate-x-1/2 forced-colors:bg-[ButtonText]"
      />

      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- custom handle implements WAI-ARIA slider pattern directly (Shift+Arrow 10-step, RTL reversal)
        role="slider"
        tabIndex={0}
        data-slot="compare-slider-handle"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        onKeyDown={handleKeyDown}
        style={anchorStyle}
        className="glass-clear focus-ring pressable absolute top-1/2 z-30 flex min-h-touch min-w-touch cursor-ew-resize touch-none -translate-y-1/2 items-center justify-center rounded-full shadow-overlay transition-transform duration-(--duration-press) ease-(--ease-spring) backdrop-filter-none! ltr:-translate-x-1/2 rtl:translate-x-1/2 motion-reduce:transition-none"
      >
        <MoveHorizontalIcon className="size-5 shrink-0" aria-hidden="true" />
      </div>
    </div>
  );
}

export { CompareSlider, type CompareSliderProps };
