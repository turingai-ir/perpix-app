import { useEffect, type RefObject } from "react";

import { useKeyboardViewport } from "@/shared/hooks/use-keyboard-viewport";

/** The browser keeps only the text field in view above the keyboard; this shows the send button under it as well. */
export function useComposerAboveKeyboard(
  card: RefObject<HTMLElement | null>,
): void {
  const { open, height } = useKeyboardViewport();
  useEffect(() => {
    const element = card.current;
    if (!open || !element?.contains(document.activeElement)) return;
    if (element.offsetHeight <= height) {
      element.scrollIntoView({ block: "nearest" });
    }
  }, [open, height, card]);
}
