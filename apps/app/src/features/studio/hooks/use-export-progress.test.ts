import { expect, test, vi } from "vite-plus/test";

import { createExportProgress } from "./use-export-progress";

test("tells its listeners about a new percent once, and not after they left", () => {
  const progress = createExportProgress();
  const listener = vi.fn();
  const leave = progress.subscribe(listener);
  expect(progress.get()).toBeNull();

  progress.set(0);
  progress.set(0);
  expect(progress.get()).toBe(0);
  expect(listener).toHaveBeenCalledTimes(1);

  leave();
  progress.set(null);
  expect(progress.get()).toBeNull();
  expect(listener).toHaveBeenCalledTimes(1);
});
