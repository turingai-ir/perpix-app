import { describe, expect, it } from "vite-plus/test";
import { isPersistableQueryKey } from "./query-persistence";

describe("isPersistableQueryKey", () => {
  it("allows regular data queries", () => {
    expect(isPersistableQueryKey(["get", "/api/v1/user/me"])).toBe(true);
    expect(isPersistableQueryKey(["get", "/api/v1/wallet"])).toBe(true);
    expect(isPersistableQueryKey(["get", "/api/v1/files", { page: 1 }])).toBe(
      true,
    );
    expect(isPersistableQueryKey(["get", "/api/v1/ai/models"])).toBe(true);
    expect(
      isPersistableQueryKey(["get", "/api/v1/subscriptions/active"]),
    ).toBe(true);
  });

  it("blocks auth, tokens, credentials, api keys, and checkout verify endpoints", () => {
    expect(isPersistableQueryKey(["get", "/api/v1/auth/csrf"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/auth/session"])).toBe(false);
    expect(isPersistableQueryKey(["post", "/api/v1/auth/refresh"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/access_token"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/api-keys"])).toBe(false);
    expect(isPersistableQueryKey(["get", "/api/v1/payment/verify/123"])).toBe(
      false,
    );
    expect(isPersistableQueryKey(["auth", "token"])).toBe(false);
  });
});
