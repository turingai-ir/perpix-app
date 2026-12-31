import { useEffect, useState } from "react";

/**
 * True only once `isPending` has lasted `delayMs`, so a fast response never flashes a skeleton.
 */
export const useDeferredPending = (
  isPending: boolean,
  delayMs = 150,
): boolean => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!isPending) {
      setShow(false);
      return;
    }
    const id = window.setTimeout(() => setShow(true), delayMs);
    return () => window.clearTimeout(id);
  }, [isPending, delayMs]);

  return isPending && show;
};
