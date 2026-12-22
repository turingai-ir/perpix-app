import { describe, expect, it } from "vite-plus/test";

import { accessTokenSubject } from "./access-token-subject";

const token = (claims: object) => `h.${btoa(JSON.stringify(claims))}.s`;

describe("accessTokenSubject", () => {
  it("returns the uuid in sub", () => {
    const sub = "0b8f2c1e-9a3d-4e6f-8b7a-1c2d3e4f5a6b";

    expect(accessTokenSubject(token({ sub }))).toBe(sub);
  });

  it("returns null for anything that is not a uuid or a token", () => {
    expect(accessTokenSubject(token({ sub: "user@example.com" }))).toBeNull();
    expect(accessTokenSubject("garbage")).toBeNull();
    expect(accessTokenSubject(null)).toBeNull();
  });
});
