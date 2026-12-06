import { useEffect, useRef } from "react";

/** Calls `onDelete` when Delete or Backspace is pressed, unless the user is typing in a field. */
export function useDeleteKey(onDelete: () => void) {
  const latest = useRef(onDelete);
  useEffect(() => {
    latest.current = onDelete;
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      latest.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
