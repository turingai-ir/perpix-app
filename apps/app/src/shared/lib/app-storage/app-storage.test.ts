import { describe, expect, it } from "vite-plus/test";
import {
  APP_STORAGE_SCHEMA_VERSION,
  getPref,
  isPersistableQueryKey,
  removePref,
  setPref,
} from "./index";
import { prefixKey } from "./schema";
import { makeEnvelope } from "./store";

describe("app-storage", () => {
  it("exposes a positive integer schema version", () => {
    expect(Number.isInteger(APP_STORAGE_SCHEMA_VERSION)).toBe(true);
    expect(APP_STORAGE_SCHEMA_VERSION).toBeGreaterThan(0);
  });

  it("reads and writes preferences synchronously via the in-memory mirror", () => {
    setPref("gallery:sort", "size");
    expect(getPref("gallery:sort", "original")).toBe("size");
    removePref("gallery:sort");
    expect(getPref("gallery:sort", "original")).toBe("original");
  });

  it("allows data queries and blocks auth/secret endpoints", () => {
    expect(isPersistableQueryKey(["get", "/api/v1/user/me"])).toBe(true);
    expect(isPersistableQueryKey(["get", "/api/v1/wallet"])).toBe(true);
    expect(isPersistableQueryKey(["get", "/api/v1/auth/csrf"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/api-keys"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/payment/verify/1"])).toBe(
      false,
    );
  });

  it("creates versioned envelopes with namespace prefixes", () => {
    expect(prefixKey("pref", "gallery:sort")).toBe("pref:gallery:sort");
    expect(makeEnvelope("query", { ok: true }).version).toBe(
      APP_STORAGE_SCHEMA_VERSION,
    );
  });
});
