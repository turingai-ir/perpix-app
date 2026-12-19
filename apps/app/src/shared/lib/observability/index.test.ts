import type { ErrorEvent } from "@sentry/react";
import { describe, expect, it } from "vite-plus/test";

import { categorize } from "./index";

const event = (extra: Partial<ErrorEvent>): ErrorEvent => ({
  type: undefined,
  ...extra,
});

describe("categorize", () => {
  it("files a console warning under console and the page's area", () => {
    const tagged = categorize(event({ logger: "console" }), "/studio/123");

    expect(tagged.tags).toEqual({
      service: "app",
      category: "console",
      area: "studio",
    });
  });

  it("keeps a category that was already set", () => {
    const tagged = categorize(event({ tags: { category: "render" } }), "/");

    expect(tagged.tags?.category).toBe("render");
    expect(tagged.tags?.area).toBe("home");
  });
});
