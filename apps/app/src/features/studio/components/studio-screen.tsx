import type { ReactNode } from "react";

import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
import { useViewportBreakpoint } from "@/shared/hooks";
import { useKeyboardViewport } from "@/shared/hooks/use-keyboard-viewport";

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
  /** Unifies `panel` and `footer` inside a single glass tray (used when the timeline is open). */
  unifiedPanel?: boolean;
  /** With `fill`: how much of a phone's screen an open sheet takes. The bars step aside and the content fits above it. */
  sheetHeight?: string;
  /** Drops Liquid Glass blur to solid flat while playing, scrubbing, or dragging for 60fps mobile smoothness. */
  canvasBusy?: boolean;
  /** Called on a primary press directly on the empty backdrop behind the floating bars. */
  onBackdropPointerDown?: () => void;
  children: ReactNode;
}

/** On a phone the dock takes the whole width, its actions sharing it evenly; on a wider screen it stays compact. */
const BAR_FILLS =
  "flex justify-center max-md:[&_[data-slot=toolbar]]:w-full max-md:[&_[data-slot=toolbar]>div]:flex-1";

/**
 * A studio page: floating glass bars over the app backdrop, and solid content that scrolls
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
  unifiedPanel = false,
  sheetHeight,
  canvasBusy = false,
  onBackdropPointerDown,
  children,
}: StudioScreenProps) {
  const { md, short } = useViewportBreakpoint();
  const keyboard = useKeyboardViewport();
  /** A phone with the keyboard up: only the canvas and the field being typed in fit, so the bars step aside. */
  const typing = fill && keyboard.open && (!md || short);
  const underSheet = fill && !md && sheetHeight !== undefined;
  const barsHidden = typing || underSheet;
  /** A phone on its side has little height and spare width: the dock stands beside the canvas, not under it. */
  const sideDock = fill && short && !unifiedPanel;
  /** The open timeline would leave the canvas no height there, so it takes the other side of the screen. */
  const sideTray = fill && short && unifiedPanel && Boolean(panel);
  let paddingBottom: string | undefined;
  if (typing) {
    paddingBottom = "4.5rem";
  } else if (underSheet) {
    // The sheet floats: its own gap to the bottom edge counts too.
    paddingBottom = `calc(${sheetHeight} + 0.75rem + max(env(safe-area-inset-bottom, 0px), 0.5rem))`;
  } else if (sideDock) {
    paddingBottom = `calc(env(safe-area-inset-bottom) + ${panel ? panelHeight + 16 : 12}px)`;
  } else if (sideTray) {
    paddingBottom = "calc(env(safe-area-inset-bottom) + 12px)";
  } else if (fill && panel) {
    paddingBottom = `calc(env(safe-area-inset-bottom) + 4.5rem + ${panelHeight + 8}px)`;
  }

  return (
    <div
      data-canvas-busy={canvasBusy ? "" : undefined}
      style={typing ? { height: keyboard.height } : undefined}
      className="relative isolate flex h-dvh flex-col"
    >
      <header
        hidden={barsHidden}
        className={cn(
          "absolute inset-x-0 top-0 z-10 px-inset pt-[calc(env(safe-area-inset-top)+0.75rem)] md:px-inset-lg short:pt-[calc(env(safe-area-inset-top)+0.25rem)]",
          fill && "pointer-events-none",
        )}
      >
        <div
          data-glass
          className={cn(
            "mx-auto flex max-w-6xl items-center gap-1.5 rounded-full glass p-1.5 sm:gap-block sm:px-3 sm:py-2 short:py-1",
            fill && "pointer-events-auto",
          )}
        >
          {leading}
          <h1
            className={cn(
              "min-w-0 flex-1",
              titleHiddenOnPhone && "max-sm:sr-only",
            )}
          >
            <Typography
              render={<span />}
              variant="headline"
              truncate
              className="block"
            >
              {title}
            </Typography>
          </h1>
          {action}
        </div>
      </header>
      <main
        data-clarity-mask="true"
        onPointerDown={(event) => {
          if (!onBackdropPointerDown) return;
          if (event.pointerType === "mouse" && event.button !== 0) return;
          if (
            event.target === event.currentTarget ||
            event.target === event.currentTarget.firstElementChild
          ) {
            onBackdropPointerDown();
          }
        }}
        style={{
          ...(paddingBottom ? { paddingBottom } : null),
          ...(typing ? { paddingTop: "0.5rem" } : null),
          ...(underSheet
            ? { paddingTop: "calc(env(safe-area-inset-top) + 0.75rem)" }
            : null),
        }}
        className={cn(
          "min-h-0 flex-1 px-inset pt-[calc(env(safe-area-inset-top)+4rem)] md:px-inset-lg md:pt-[calc(env(safe-area-inset-top)+5.25rem)] short:pt-[calc(env(safe-area-inset-top)+3.75rem)]",
          sideDock && "pe-28!",
          sideTray && "pe-[calc(58%+1.5rem)]!",
          fill
            ? "overflow-clip pb-[calc(env(safe-area-inset-bottom)+4.5rem)]"
            : "overflow-y-auto overscroll-contain pb-28 md:pb-inset-lg",
        )}
      >
        <div className={cn("mx-auto max-w-6xl", fill && "size-full")}>
          {children}
        </div>
      </main>
      {footer ? (
        <footer
          hidden={barsHidden}
          className={cn(
            "absolute inset-x-0 bottom-0 z-10 px-inset pb-[calc(env(safe-area-inset-bottom)+0.75rem)] short:pb-[calc(env(safe-area-inset-bottom)+0.25rem)]",
            fill && "pointer-events-none",
            !fill && "md:hidden",
          )}
        >
          {fill ? (
            unifiedPanel && panel ? (
              <div
                data-glass
                className={cn(
                  "pointer-events-auto mx-auto flex max-w-6xl flex-col overflow-hidden rounded-panel glass shadow-popover",
                  sideTray && "me-0 w-[58%]",
                )}
              >
                {panel}
                <div className={cn("border-t border-border py-1", BAR_FILLS)}>
                  {footer}
                </div>
              </div>
            ) : (
              <div className="mx-auto flex max-w-6xl flex-col gap-2">
                {panel ? (
                  <div
                    className={cn("pointer-events-auto", sideDock && "me-28")}
                  >
                    {panel}
                  </div>
                ) : null}
                <div
                  className={
                    sideDock
                      ? "absolute end-inset bottom-[calc(env(safe-area-inset-bottom)+0.25rem)] flex max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-4rem)] overflow-y-auto overscroll-contain [&_[data-slot=toolbar]>div]:flex-col [&_[data-slot=toolbar]>div]:items-stretch"
                      : BAR_FILLS
                  }
                >
                  <div
                    className={cn(
                      "pointer-events-auto inline-flex max-w-full",
                      !sideDock && "max-md:w-full max-md:max-w-md",
                    )}
                  >
                    {footer}
                  </div>
                </div>
              </div>
            )
          ) : (
            <div data-glass className="rounded-full glass p-1">
              {footer}
            </div>
          )}
        </footer>
      ) : null}
    </div>
  );
}
