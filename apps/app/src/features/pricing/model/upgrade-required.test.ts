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

  it("infers subtitle plans from studio/caption scopes or context when required_kind is omitted", () => {
    expect(
      parseUpgradeRequired({
        required_scopes: ["studio:read"],
      }),
    ).toEqual({ kind: "caption", requiredScopes: ["studio:read"] });

    expect(
      parseUpgradeRequired(
        {
          required_scopes: ["some:scope"],
        },
        { defaultKind: "caption" },
      ),
    ).toEqual({ kind: "caption", requiredScopes: ["some:scope"] });

    expect(
      parseUpgradeRequired({
        detail: {
          required_kind: "caption",
          required_scopes: ["caption:export"],
        },
      }),
    ).toEqual({ kind: "caption", requiredScopes: ["caption:export"] });
  });

  it("prefers caption when required_scopes are studio/caption scopes even if required_kind is core", () => {
    expect(
      parseUpgradeRequired({
        required_kind: "core",
        required_scopes: ["studio:read"],
      }),
    ).toEqual({
      kind: "caption",
      requiredScopes: ["studio:read"],
    });
  });

  it("keeps explicit core kind even in caption context", () => {
    expect(
      parseUpgradeRequired(
        { required_kind: "core" },
        { defaultKind: "caption" },
      ),
    ).toEqual({
      kind: "core",
      requiredScopes: [],
    });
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
