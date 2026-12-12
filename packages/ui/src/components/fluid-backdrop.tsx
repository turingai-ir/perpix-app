import { useCallback, useRef, useState, type ComponentProps } from "react";
import { useFluidBackdrop } from "@perpix/ui/hooks/use-fluid-backdrop";
import { cn } from "@perpix/ui/lib/utils";

type FluidBackdropProps = ComponentProps<"div">;

/**
 * A living WebGL pigment mesh of fixed height that follows the light or dark theme and the pointer (tracked on the window, so content above it does not block it).
 * Set the height with a `h-*` class (default `h-96`); children sit above it. The bottom edge fades into
 * the page, so it can sit at the top of a screen without a seam. Without WebGL it falls back to the
 * still `backdrop-mesh`. Decorative: the canvas is hidden from assistive technology.
 */
function FluidBackdrop({ className, children, ...props }: FluidBackdropProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [supported, setSupported] = useState(true);
  const markUnsupported = useCallback(() => setSupported(false), []);
  useFluidBackdrop(canvasRef, hostRef, markUnsupported);

  return (
    <div
      ref={hostRef}
      data-slot="fluid-backdrop"
      className={cn("relative isolate h-96 w-full overflow-hidden", className)}
      {...props}
    >
      <div
        aria-hidden="true"
        data-slot="fluid-backdrop-canvas"
        className="pointer-events-none absolute inset-0 -z-10 mask-b-from-70% mask-b-to-100% select-none"
      >
        {supported ? (
          <canvas ref={canvasRef} className="size-full" />
        ) : (
          <div className="size-full backdrop-mesh" />
        )}
      </div>
      {children}
    </div>
  );
}

export { FluidBackdrop, type FluidBackdropProps };
