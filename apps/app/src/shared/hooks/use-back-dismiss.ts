import { useEffect, useRef } from "react";

let nextOverlayId = 1;
const activeOverlayStack: Array<{ id: number; dismiss: () => void }> = [];

/**
 * Dismisses the topmost open overlay (modal / sheet / drawer).
 * Designed so CapacitorJS Android's `App.addListener("backButton")` can delegate
 * straight into the exact same LIFO overlay stack as browser `popstate`.
 */
export function dismissTopOverlay(): boolean {
  const top = activeOverlayStack[activeOverlayStack.length - 1];
  if (!top) return false;
  top.dismiss();
  return true;
}

export interface BackDismissWindow {
  history: Pick<History, "state" | "pushState" | "back">;
  addEventListener: (type: "popstate", listener: () => void) => void;
  removeEventListener: (type: "popstate", listener: () => void) => void;
}

export function attachBackDismiss(
  target: BackDismissWindow,
  onClose: () => void,
): () => void {
  const overlayId = nextOverlayId++;
  target.history.pushState({ perpixOverlayId: overlayId }, "");
  let active = true;

  const removeFromStack = () => {
    const idx = activeOverlayStack.findIndex((entry) => entry.id === overlayId);
    if (idx !== -1) activeOverlayStack.splice(idx, 1);
  };

  const handlePopState = () => {
    if (!active) return;
    active = false;
    removeFromStack();
    onClose();
  };

  const dismiss = () => {
    if (!active) return;
    active = false;
    removeFromStack();
    onClose();
    const state = target.history.state as { perpixOverlayId?: number } | null;
    if (state?.perpixOverlayId === overlayId) {
      target.history.back();
    }
  };

  activeOverlayStack.push({ id: overlayId, dismiss });
  target.addEventListener("popstate", handlePopState);
  return () => {
    target.removeEventListener("popstate", handlePopState);
    if (!active) return;
    active = false;
    removeFromStack();
    const state = target.history.state as { perpixOverlayId?: number } | null;
    // Only pop our dummy entry if no forward navigation (e.g. clicking a link in the sidebar) replaced it.
    if (state?.perpixOverlayId === overlayId) {
      target.history.back();
    }
  };
}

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
