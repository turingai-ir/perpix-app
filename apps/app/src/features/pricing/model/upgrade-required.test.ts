import { describe, expect, it } from "vite-plus/test";
import { isCaptionLimitError, parseUpgradeRequired } from "./upgrade-required";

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

describe("isCaptionLimitError", () => {
  it("recognises the studio transcript limit codes only", () => {
    expect(isCaptionLimitError({ status_code: 1908 })).toBe(true);
    expect(isCaptionLimitError({ status_code: 1915 })).toBe(true);
    expect(isCaptionLimitError({ status_code: 1000 })).toBe(false);
    expect(isCaptionLimitError(null)).toBe(false);
  });
});
