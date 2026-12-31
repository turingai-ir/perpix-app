import { describe, expect, it } from "vite-plus/test";
import type { SettingsField } from "../services/settings-api";
import { changedValues, toPhone } from "./changes";

const field = (name: string, extra: Partial<SettingsField> = {}) => ({
  name,
  kind: "text" as const,
  is_secret: false,
  is_required: true,
  is_set: true,
  value: "",
  ...extra,
});

describe("changedValues", () => {
  const fields = [
    field("url", { kind: "address", value: "https://a.example" }),
    field("api_key", { is_secret: true }),
    field("percent", { kind: "percent", value: "10" }),
  ];

  it("sends only what changed", () => {
    expect(
      changedValues(fields, { url: "https://a.example ", percent: "۹" }),
    ).toEqual({ percent: "9" });
  });

  it("keeps a secret that is left empty", () => {
    expect(changedValues(fields, { api_key: "" })).toEqual({});
    expect(changedValues(fields, { api_key: "k" })).toEqual({ api_key: "k" });
  });
});

describe("changedValues of numbers", () => {
  it("reads Persian digits", () => {
    const fields = [field("session_days", { kind: "number", value: "30" })];
    expect(changedValues(fields, { session_days: "۱۵" })).toEqual({
      session_days: "15",
    });
  });
});

describe("toPhone", () => {
  it("writes an Iranian number with its country code", () => {
    expect(toPhone("۰۹۱۲۳۴۵۶۷۸۹")).toBe("+989123456789");
  });
});
