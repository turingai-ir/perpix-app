import type { Page } from "@playwright/test";

export type ScrollMetrics = { fps: number; longTasks: number; blurLayers: number };

/** Counts elements that currently run a backdrop-filter (each is a GPU blur layer). */
export const countBlurLayers = (page: Page): Promise<number> =>
  page.evaluate(
    () =>
      [...document.querySelectorAll("*")].filter((el) => {
        if (!el.getClientRects().length) return false;
        const s = getComputedStyle(el);
        const v = s.backdropFilter || s.getPropertyValue("-webkit-backdrop-filter");
        return v !== "" && v !== "none";
      }).length,
  );

/** Scrolls the largest scroll container back and forth under CPU throttling and reports fps and long tasks. */
export const measureScroll = async (
  page: Page,
  opts: { cpuSlowdown: number; durationMs: number },
): Promise<ScrollMetrics> => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: opts.cpuSlowdown });
  const blurLayers = await countBlurLayers(page);
  const result = await page.evaluate(async (durationMs) => {
    const scrollers = [...document.querySelectorAll<HTMLElement>("*")].filter(
      (el) => el.scrollHeight > el.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(el).overflowY),
    );
    const target = scrollers.sort((a, b) => b.scrollHeight - a.scrollHeight)[0] ?? document.scrollingElement!;
    let longTasks = 0;
    const po = new PerformanceObserver((l) => (longTasks += l.getEntries().length));
    po.observe({ entryTypes: ["longtask"] });
    let frames = 0;
    const start = performance.now();
    const max = Math.max(1, target.scrollHeight - target.clientHeight);
    await new Promise<void>((done) => {
      const tick = (now: number) => {
        frames += 1;
        const t = (now - start) / durationMs;
        target.scrollTop = (0.5 - 0.5 * Math.cos(t * Math.PI * 4)) * max;
        if (now - start < durationMs) requestAnimationFrame(tick);
        else done();
      };
      requestAnimationFrame(tick);
    });
    po.disconnect();
    return { fps: Math.round((frames / (performance.now() - start)) * 1000), longTasks };
  }, opts.durationMs);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  return { ...result, blurLayers };
};
