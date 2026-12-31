import { describe, expect, it } from "vite-plus/test";

import { swapsToProxy } from "./proxy-swap";

describe("swapsToProxy", () => {
  it("moves a session of the original to the preview copy once it is there", () => {
    expect(
      swapsToProxy({ fromProxy: false, proxyReady: true, playing: false }),
    ).toBe(true);
  });

  it("never swaps while playing: the picture would drop out under the sound", () => {
    expect(
      swapsToProxy({ fromProxy: false, proxyReady: true, playing: true }),
    ).toBe(false);
  });

  it("leaves a session alone while there is no copy, or when it already plays it", () => {
    expect(
      swapsToProxy({ fromProxy: false, proxyReady: false, playing: false }),
    ).toBe(false);
    expect(
      swapsToProxy({ fromProxy: true, proxyReady: true, playing: false }),
    ).toBe(false);
  });
});
