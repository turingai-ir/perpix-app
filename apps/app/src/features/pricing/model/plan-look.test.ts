import { describe, expect, test } from "vite-plus/test";

import { resolvePlanLook } from "./plan-look";

describe("resolvePlanLook", () => {
  test.each([
    [
      { core: "free", caption: "free" },
      { kind: "free", tier: "free" },
    ],
    [
      { core: "active", caption: "free" },
      { kind: "core", tier: "active" },
    ],
    [
      { core: "free", caption: "active" },
      { kind: "caption", tier: "active" },
    ],
    [
      { core: "active", caption: "active" },
      { kind: "dual", tier: "active" },
    ],
    [
      { core: "top", caption: "active" },
      { kind: "dual", tier: "top" },
    ],
    [
      { core: "active", caption: "top" },
      { kind: "dual", tier: "top" },
    ],
    [
      { core: "top", caption: "free" },
      { kind: "core", tier: "top" },
    ],
  ] as const)("website: %o", (tiers, look) => {
    expect(resolvePlanLook(tiers)).toEqual(look);
  });

  test.each([
    [{ caption: "free" }, { kind: "free", tier: "free" }],
    [{ caption: "active" }, { kind: "caption", tier: "active" }],
    [{ caption: "top" }, { kind: "caption", tier: "top" }],
  ] as const)("app, which only has subtitle plans: %o", (tiers, look) => {
    expect(resolvePlanLook(tiers)).toEqual(look);
  });

  test("a plan that is known counts even when the other could not be read", () => {
    expect(resolvePlanLook({ caption: "active" })?.kind).toBe("caption");
  });

  test("nothing readable changes nothing", () => {
    expect(resolvePlanLook({})).toBeNull();
  });
});
