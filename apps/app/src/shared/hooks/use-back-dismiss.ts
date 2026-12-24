import { useEffect, useRef } from "react";

export interface BackDismissWindow {
  history: Pick<History, "state" | "pushState" | "back">;
  addEventListener: (type: "popstate", listener: () => void) => void;
  removeEventListener: (type: "popstate", listener: () => void) => void;
}

interface Overlay {
  onClose: () => void;
}

/** Marks the extra history entry that Back uses up while an overlay is open. */
const GUARD = "perpixOverlay";

const holdsGuard = (history: Pick<History, "state">): boolean =>
  Boolean((history.state as Record<string, unknown> | null)?.[GUARD]);

/** Whether the page is on the entry an open overlay added, so a navigation should replace it, not follow it. */
export const isOnOverlayEntry = (): boolean =>
  typeof window !== "undefined" && holdsGuard(window.history);

/**
 * One extra history entry for all open overlays, however many there are. Back uses it up and asks the top overlay
 * to close; while any is still open (one below it, or one that refused), the entry is put back. When the last one
 * closes by itself the entry is taken away, a moment later, so a panel that opens another keeps the same entry.
 */
class BackGuard {
  private readonly overlays: Overlay[] = [];
  /** Our own `history.back()` was called and its popstate has not come yet. */
  private leaving = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly target: BackDismissWindow) {
    target.addEventListener("popstate", this.onPopState);
  }

  attach(onClose: () => void): () => void {
    const overlay: Overlay = { onClose };
    this.overlays.push(overlay);
    if (!this.leaving) this.hold();
    return () => {
      const index = this.overlays.indexOf(overlay);
      if (index === -1) return;
      this.overlays.splice(index, 1);
      this.settleSoon();
    };
  }

  dismissTop(): boolean {
    const top = this.overlays.at(-1);
    top?.onClose();
    return top !== undefined;
  }

  private readonly onPopState = () => {
    const ours = this.leaving;
    this.leaving = false;
    if (!ours && !holdsGuard(this.target.history)) this.dismissTop();
    this.settleSoon();
  };

  /** Waits for the overlays that are closing or opening now, then makes the history match what is open. */
  private settleSoon() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (this.leaving) return;
      if (this.overlays.length > 0) this.hold();
      else if (holdsGuard(this.target.history)) {
        // A link that was followed replaced the state, and then there is nothing of ours to take away.
        this.leaving = true;
        this.target.history.back();
      }
    });
  }

  private hold() {
    const { history } = this.target;
    if (holdsGuard(history)) return;
    // The router's own fields stay, so it still knows where in its history this is.
    history.pushState(
      { ...(history.state as Record<string, unknown> | null), [GUARD]: true },
      "",
    );
  }
}

const guards = new WeakMap<BackDismissWindow, BackGuard>();

const guardOf = (target: BackDismissWindow): BackGuard => {
  const existing = guards.get(target);
  if (existing) return existing;
  const made = new BackGuard(target);
  guards.set(target, made);
  return made;
};

/**
 * Dismisses the topmost open overlay (modal / sheet / drawer).
 * Designed so CapacitorJS Android's `App.addListener("backButton")` can delegate
 * straight into the exact same LIFO overlay stack as browser `popstate`.
 */
export function dismissTopOverlay(): boolean {
  if (typeof window === "undefined") return false;
  return guardOf(window).dismissTop();
}

/** Lets Back close an overlay; returns how to stop, for when it closed. An `onClose` that does nothing keeps it open. */
export const attachBackDismiss = (
  target: BackDismissWindow,
  onClose: () => void,
): (() => void) => guardOf(target).attach(onClose);

/**
 * Intercepts mobile/browser hardware Back (`popstate`) while an overlay is open
 * so pressing Back dismisses the overlay instead of navigating away.
 */
export function useBackDismiss(open: boolean, onClose: () => void): void {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    return attachBackDismiss(window, () => onCloseRef.current());
  }, [open]);
}
