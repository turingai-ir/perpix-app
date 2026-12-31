import { describe, expect, it } from "vite-plus/test";
import {
  PREF_DEFINITIONS,
  PREFS_DB_NAME,
  QUERY_CACHE_DB_NAME,
  QUERY_CACHE_VERSION,
  getPref,
  isPersistableQueryKey,
  removePref,
  resolveVersionedPref,
  setPref,
} from "./index";

describe("app-storage (isolated stores + per-key versioning)", () => {
  it("uses separate IndexedDB databases for queries and preferences", () => {
    expect(QUERY_CACHE_DB_NAME).not.toBe(PREFS_DB_NAME);
    expect(Number.isInteger(QUERY_CACHE_VERSION)).toBe(true);
    expect(QUERY_CACHE_VERSION).toBeGreaterThan(0);
  });

  it("defines independent integer versions per preference key", () => {
    for (const def of Object.values(PREF_DEFINITIONS)) {
      expect(def.key.length).toBeGreaterThan(0);
      expect(Number.isInteger(def.version)).toBe(true);
      expect(def.version).toBeGreaterThan(0);
    }
  });

  it("lazily migrates outdated preference versions and falls back to default without migrate", () => {
    const defWithMigrate = {
      key: "test:pref",
      version: 2,
      defaultValue: { mode: "auto" },
      migrate: (oldVal: unknown, oldVersion: number) =>
        oldVersion === 1 && typeof oldVal === "string"
          ? { mode: oldVal }
          : undefined,
    };

    expect(
      resolveVersionedPref(
        { version: 1, updatedAt: 1, value: "compact" },
        defWithMigrate,
      ),
    ).toEqual({ value: { mode: "compact" }, needsWrite: true });

    expect(
      resolveVersionedPref(
        { version: 2, updatedAt: 1, value: { mode: "full" } },
        defWithMigrate,
      ),
    ).toEqual({ value: { mode: "full" }, needsWrite: false });

    const defNoMigrate = {
      key: "test:simple",
      version: 3,
      defaultValue: "original",
    };

    expect(
      resolveVersionedPref(
        { version: 1, updatedAt: 1, value: "legacy" },
        defNoMigrate,
      ),
    ).toEqual({ value: "original", needsWrite: true });
  });

  it("reads and writes preferences synchronously via the in-memory mirror", () => {
    setPref("gallery:sort", "size");
    expect(getPref("gallery:sort", "original")).toBe("size");
    removePref("gallery:sort");
    expect(getPref("gallery:sort", "original")).toBe("original");
  });

  it("allows data queries and blocks auth/secret endpoints", () => {
    expect(
      isPersistableQueryKey(["get", "/api/v1/user/subscription/active"]),
    ).toBe(true);
    expect(isPersistableQueryKey(["get", "/api/v1/wallet"])).toBe(true);
    expect(isPersistableQueryKey(["get", "/api/v1/user/me"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/auth/csrf"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/api-keys"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/payment/verify/1"])).toBe(
      false,
    );
  });

  it("never keeps the studio queries that must run again on every load", () => {
    expect(isPersistableQueryKey(["studio-v2", "draft", "a"])).toBe(false);
    expect(isPersistableQueryKey(["studio-v2", "object-resources"])).toBe(
      false,
    );
  });
});
