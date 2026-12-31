import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

/* The Liquid Glass rules of the perpix-ui-kit skill (section 1) that the app's source can prove. */
const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sources = readdirSync(path.join(src, "features"), {
  recursive: true,
  encoding: "utf8",
})
  .map((file) => file.split(path.sep).join("/"))
  .filter(
    (file) =>
      /\.(tsx?|css)$/.test(file) && !/_tests\/|\.(test|spec)\./.test(file),
  )
  .map((file) => ({
    file,
    code: readFileSync(path.join(src, "features", file), "utf8"),
  }));

const offenders = (pattern: RegExp, allowed: readonly string[]) =>
  sources
    .filter(
      ({ file, code }) =>
        pattern.test(code) && !allowed.some((part) => file.startsWith(part)),
    )
    .map(({ file }) => file);

describe("selected is not tinted (R6)", () => {
  it("no feature shows a chosen state with the primary tint", () => {
    const ternaryTint = /\?\s*"tinted"|\?\s*"[\w-]+"\s*:\s*"tinted"/;

    expect(
      offenders(ternaryTint, [
        // Statuses, not chosen states.
        "studio/objects/caption/quota/quota-notice.tsx",
        "developers/components/connections/connection-row.tsx",
        // Not the primary action while there is nothing to export.
        "studio/components/export-button.tsx",
        // The one main action of a dialog, red instead when it throws something away.
        "studio/recorder/confirm-dialog.tsx",
      ]),
    ).toEqual([]);
  });
});

describe("blur belongs to the kit (R1)", () => {
  it("no feature writes its own backdrop blur", () => {
    expect(
      offenders(/backdrop-blur|backdrop-filter:\s*blur/, [
        // Full-screen art scenes, off in the lite tier or barely blurred.
        "auth/components/auth-celebration.module.css",
        "generation/image/components/image-generation-placeholder.module.css",
      ]),
    ).toEqual([]);
  });
});
