import { Backdrop } from "@perpix/ui/components/backdrop";
import { FluidBackdrop } from "@perpix/ui/components/fluid-backdrop";

/**
 * The one page background of the app (the studio's): the still mesh with the fluid one on top. Mounted once above
 * the routes, so navigating keeps the same WebGL context. A busy studio canvas pauses the fluid layer.
 */
export function AppBackdrop() {
  return (
    <>
      <Backdrop />
      <FluidBackdrop className="pointer-events-none fixed inset-0 -z-10 h-dvh [body:has([data-canvas-busy])_&]:hidden" />
    </>
  );
}
