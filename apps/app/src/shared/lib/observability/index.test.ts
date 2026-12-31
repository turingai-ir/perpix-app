import type { ErrorEvent } from "@sentry/react";
import { describe, expect, it } from "vite-plus/test";

import { addEnvironment, categorize } from "./index";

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

describe("addEnvironment", () => {
  it("adds device tags without overriding tags already set", () => {
    const tagged = addEnvironment(event({ tags: { fx: "forced" } }), {
      fx: "lite",
      dir: "rtl",
      lang: "fa",
      coarsePointer: true,
      displayMode: "pwa",
      online: false,
    });

    expect(tagged.tags).toEqual({
      fx: "forced",
      display_mode: "pwa",
      dir: "rtl",
      pointer: "coarse",
      online: "false",
    });
    expect(tagged.contexts?.device_ui).toMatchObject({ lang: "fa" });
  });
});
