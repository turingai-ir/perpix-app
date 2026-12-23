import { expect, it, vi } from "vite-plus/test";

import { loadPageSafely } from "./session-manager";

it("leaves the page only when the running refresh is over", async () => {
  vi.useFakeTimers();
  const assign = vi.fn();
  let endRefresh = () => {};
  // One lock, already held by a refresh.
  let queue: Promise<unknown> = new Promise<void>((resolve) => {
    endRefresh = resolve;
  });
  vi.stubGlobal("window", { location: { assign } });
  vi.stubGlobal("navigator", {
    locks: {
      request: (_: string, __: unknown, work: () => Promise<unknown>) =>
        (queue = queue.then(work)),
    },
  });

  const left = loadPageSafely("/payment/verify/1");
  await vi.advanceTimersByTimeAsync(1_000);
  expect(assign).not.toHaveBeenCalled();

  endRefresh();
  await vi.advanceTimersByTimeAsync(0);
  expect(assign).toHaveBeenCalledWith("/payment/verify/1");
  await vi.advanceTimersByTimeAsync(3_000);
  await left;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
