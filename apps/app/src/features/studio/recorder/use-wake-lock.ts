import { useEffect } from "react";

/** Keeps the screen on while the camera is up: reading a script is not touching the phone. */
export function useWakeLock(): void {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    // The browser lets the lock go when the page is hidden, so it is asked for again when it is shown.
    const hold = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock
        ?.request("screen")
        .then((sentinel) => {
          if (gone) void sentinel.release();
          else lock = sentinel;
        })
        .catch(() => {});
    };
    hold();
    document.addEventListener("visibilitychange", hold);
    return () => {
      gone = true;
      void lock?.release();
      document.removeEventListener("visibilitychange", hold);
    };
  }, []);
}
