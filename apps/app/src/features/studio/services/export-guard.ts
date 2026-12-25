/**
 * Keeps the page from being put to sleep while a video is made or recorded, as far as a page can: the screen stays on (the
 * browser lets go of the lock when the tab is hidden, so it is taken again when the tab is shown), a held Web
 * Lock keeps Chrome from freezing the tab in the background, and leaving the page asks first. What is finished is
 * kept on the device, so if the page is ended all the same, the next export goes on from there.
 * Returns what lets everything go.
 */
export function guardExport(lock = "studio-v2-export"): () => void {
  let released = false;
  let wake: WakeLockSentinel | null = null;

  const holdScreen = () => {
    if (released || wake || document.visibilityState !== "visible") return;
    navigator.wakeLock
      ?.request("screen")
      .then((sentinel) => {
        if (released) return void sentinel.release();
        wake = sentinel;
        sentinel.addEventListener("release", () => {
          wake = null;
        });
      })
      .catch(() => {});
  };
  const onVisible = () => holdScreen();
  const onLeave = (event: BeforeUnloadEvent) => event.preventDefault();

  let freeLock: () => void = () => {};
  navigator.locks
    ?.request(lock, () => new Promise<void>((resolve) => (freeLock = resolve)))
    .catch(() => {});

  holdScreen();
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("beforeunload", onLeave);
  return () => {
    released = true;
    freeLock();
    void wake?.release();
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("beforeunload", onLeave);
  };
}
