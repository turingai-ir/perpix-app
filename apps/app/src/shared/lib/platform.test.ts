import { describe, expect, it } from "vite-plus/test";
import {
  canUseSharedArrayBuffer,
  getPlatformKind,
  isNativeCapacitor,
} from "./platform";

describe("platform helpers", () => {
  it("reports web platform outside Capacitor native shell", () => {
    expect(isNativeCapacitor()).toBe(false);
    expect(getPlatformKind()).toBe("web");
  });

  it("checks crossOriginIsolated before advertising SharedArrayBuffer", () => {
    expect(typeof canUseSharedArrayBuffer()).toBe("boolean");
  });
});
