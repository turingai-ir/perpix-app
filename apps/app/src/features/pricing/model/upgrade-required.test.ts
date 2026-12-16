import { describe, expect, it } from "vite-plus/test";
import { parseUpgradeRequired } from "./upgrade-required";

describe("parseUpgradeRequired", () => {
  it("opens the subtitle plans when the backend asks for them", () => {
    expect(
      parseUpgradeRequired({
        required_kind: "caption",
        required_scopes: ["studio:read", 1],
      }),
    ).toEqual({ kind: "caption", requiredScopes: ["studio:read"] });
  });

  it("falls back to the content plans for anything else", () => {
    expect(parseUpgradeRequired({ required_kind: "core" })).toEqual({
      kind: "core",
      requiredScopes: [],
    });
    expect(parseUpgradeRequired(null)).toEqual({
      kind: "core",
      requiredScopes: [],
    });
  });
});
