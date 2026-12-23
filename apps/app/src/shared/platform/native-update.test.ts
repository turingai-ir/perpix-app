import { beforeEach, expect, it, vi } from "vite-plus/test";

const get = vi.hoisted(() => vi.fn());
vi.mock("@capacitor/core", () => ({ CapacitorHttp: { get } }));
vi.mock("@capacitor/app", () => ({
  App: { getInfo: async () => ({ version: "0.7.49" }) },
}));

import { findNativeUpdate, isNewerVersion } from "./native-update";

const url = "https://perpixai.ir/perpix.apk";
beforeEach(() => get.mockReset());

it("compares versions by number, not by text", () => {
  expect(isNewerVersion("0.7.100", "0.7.49")).toBe(true);
  expect(isNewerVersion("0.7.49", "0.7.49")).toBe(false);
  expect(isNewerVersion("0.7.9", "0.7.49")).toBe(false);
  expect(isNewerVersion("oops", "0.7.49")).toBe(false);
});

it("offers a newer APK", async () => {
  get.mockResolvedValue({ status: 200, data: { version: "0.8.0", url } });
  expect(await findNativeUpdate()).toBe(url);
});

it.each([
  { version: "0.7.49", url },
  { version: "0.8.0", url: null },
  { version: "0.8.0", url: "http://perpixai.ir/perpix.apk" },
  "<!doctype html>",
  null,
])("offers nothing for %j", async (data) => {
  get.mockResolvedValue({ status: 200, data });
  expect(await findNativeUpdate()).toBeNull();
});
