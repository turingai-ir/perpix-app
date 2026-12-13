import { normalizeTemplate } from "@perpix/caption-renderer";
import { describe, expect, it } from "vite-plus/test";

import { withKeyRole } from "./key-words";

describe("the key style", () => {
  it("gives a template with no key role a visible one", () => {
    const template = withKeyRole(normalizeTemplate(undefined));

    expect(template.roles.key).toMatchObject({
      scale: expect.any(Number),
      weight: expect.any(Number),
    });
    expect(template.roles.key?.color).toBeTruthy();
  });

  it("leaves a key role the template already has", () => {
    const own = normalizeTemplate({
      roles: { key: { color: "#ff0000", scale: 1.5 } },
    });

    expect(withKeyRole(own)).toBe(own);
  });
});
