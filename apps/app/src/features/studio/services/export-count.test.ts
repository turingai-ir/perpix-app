import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";

import { countExport, exportsToday } from "./export-count";

beforeEach(() => {
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => kept.set(key, value),
  });
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 0, 1, 23, 0));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("counts the day's videos and starts again the next day", () => {
  expect(exportsToday()).toBe(0);
  countExport();
  countExport();
  expect(exportsToday()).toBe(2);
  vi.setSystemTime(new Date(2026, 0, 2, 1, 0));
  expect(exportsToday()).toBe(0);
});
