import { describe, expect, it } from "vite-plus/test";
import fa from "@/services/i18/locales/fa.json";

const supportFields = [
  "enabled",
  "bot_token",
  "chat_id",
  "webhook_secret",
  "admin_url",
] as const;

describe("support settings", () => {
  it("has a title for the section", () => {
    expect(fa.serviceSettings.sections).toHaveProperty("support.title");
    expect(fa.serviceSettings.sections).toHaveProperty("support.description");
  });

  it.each(supportFields)("names the field %s", (name) => {
    expect(fa.serviceSettings.fields).toHaveProperty(`support.${name}.label`);
  });
});
