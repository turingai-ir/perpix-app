import type { ReactNode } from "react";

import { Backdrop } from "@perpix/ui/components/backdrop";
import { FluidBackdrop } from "@perpix/ui/components/fluid-backdrop";
import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
import { useViewportBreakpoint } from "@/shared/hooks";
import { useKeyboardViewport } from "../hooks/use-keyboard-viewport";

interface StudioScreenProps {
  title: ReactNode;
  /** Leaves the title to screen readers on a phone, where the bar's room belongs to the actions. */
  titleHiddenOnPhone?: boolean;
  /** Sits before the title in the floating bar (a way back). */
  leading?: ReactNode;
  /** Sits beside the title in the floating bar. */
  action?: ReactNode;
  /** A floating bar under the content, within thumb reach on a phone. */
  footer?: ReactNode;
  /**
   * An editor: the content fills the space between the bars instead of scrolling under them, and the footer
   * stays at every width.
   */
  fill?: boolean;
  /** With `fill`: a panel above the footer (the timeline or scrubber), and how tall it is, so the content leaves room. */
  panel?: ReactNode;
  panelHeight?: number;
  /** Drops Liquid Glass blur to solid flat while playing, scrubbing, or dragging for 60fps mobile smoothness. */
  canvasBusy?: boolean;
  children: ReactNode;
}

/**
 * A studio page: floating glass bars over a colourful backdrop, and solid content that scrolls
 * under them edge to edge.
 */
export function StudioScreen({
  title,
  titleHiddenOnPhone = false,
  leading,
  action,
  footer,
  fill = false,
  panel,
  panelHeight = 0,
  canvasBusy = false,
  children,
}: StudioScreenProps) {
  const { md } = useViewportBreakpoint();
  const keyboard = useKeyboardViewport();
  /** A phone with the keyboard up: only the canvas and the field being typed in fit, so the bars step aside. */
  const typing = fill && keyboard.open && !md;
  let paddingBottom: string | undefined;
  if (typing) {
    paddingBottom = "4.5rem";
  } else if (fill && panel) {
    paddingBottom = `calc(env(safe-area-inset-bottom) + 5.25rem + ${panelHeight + 8}px)`;
  }

  return (
    <div
      data-canvas-busy={canvasBusy ? "" : undefined}
      style={typing ? { height: keyboard.height } : undefined}
      className="relative isolate flex h-dvh flex-col"
    >
      <Backdrop />
      <FluidBackdrop className="pointer-events-none absolute inset-0 -z-10 h-full in-data-canvas-busy:hidden" />
      <header
        hidden={typing}
        className="absolute inset-x-0 top-0 z-10 px-inset pt-[calc(env(safe-area-inset-top)+0.75rem)] md:px-inset-lg"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-1 rounded-full glass py-1.5 ps-3 pe-1.5 sm:gap-block sm:py-2 sm:ps-inset sm:pe-2">
          {leading}
          <h1 className="min-w-0 flex-1">
            <Typography
              render={<span />}
              variant="headline"
              truncate
              className={cn("block", titleHiddenOnPhone && "max-sm:sr-only")}
            >
              {title}
            </Typography>
          </h1>
          {action}
        </div>
      </header>
      <main
        data-clarity-mask="true"
        style={{
          ...(paddingBottom ? { paddingBottom } : null),
          ...(typing ? { paddingTop: "0.5rem" } : null),
        }}
        className={cn(
          "min-h-0 flex-1 px-inset pt-[calc(env(safe-area-inset-top)+4.5rem)] md:px-inset-lg md:pt-[calc(env(safe-area-inset-top)+5.5rem)]",
          fill
            ? "overflow-clip pb-[calc(env(safe-area-inset-bottom)+5.25rem)]"
            : "overflow-y-auto overscroll-contain pb-28 md:pb-inset-lg",
        )}
      >
        <div className={cn("mx-auto max-w-6xl", fill && "size-full")}>
          {children}
        </div>
      </main>
      {footer ? (
        <footer
          hidden={typing}
          className={cn(
            "absolute inset-x-0 bottom-0 z-10 px-inset pb-[calc(env(safe-area-inset-bottom)+0.75rem)]",
            !fill && "md:hidden",
          )}
        >
          {fill ? (
            <div className="mx-auto flex max-w-6xl flex-col gap-2">
              {panel}
              <div className="flex justify-center">{footer}</div>
            </div>
          ) : (
            <div className="rounded-full glass p-1">{footer}</div>
          )}
        </footer>
      ) : null}
    </div>
  );
}
