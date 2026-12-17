import { useEffect, useRef } from "react";

let nextOverlayId = 1;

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

  const handlePopState = () => {
    if (!active) return;
    active = false;
    onClose();
  };

  target.addEventListener("popstate", handlePopState);
  return () => {
    target.removeEventListener("popstate", handlePopState);
    if (!active) return;
    active = false;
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
