import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const SRC = join(import.meta.dirname, "../../..");
const KIT = join(SRC, "../../../packages/ui/src/components");
const LEGACY_DIR = join(SRC, "shared/ui");

/**
 * Pages still on the legacy `@/shared/ui/<name>` copy of a component that the
 * kit (`@perpix/ui/components/<name>`) also ships. This list may only shrink:
 * migrate a file, then delete its entry. Never add one.
 */
const LEGACY_ALLOWLIST: Record<string, number> = {
  dialog: 12,
  "dropdown-menu": 1,
  popover: 7,
  select: 4,
  typography: 8,
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

const twins = readdirSync(KIT)
  .filter((n) => n.endsWith(".tsx"))
  .map((n) => n.replace(/\.tsx$/, ""));

function importers(name: string): string[] {
  const needle = new RegExp(`from ["']@/shared/ui/${name}["']`);
  return files(SRC)
    .filter((f) => !f.startsWith(LEGACY_DIR))
    .filter((f) => needle.test(readFileSync(f, "utf8")))
    .map((f) => relative(SRC, f));
}

describe("legacy shared/ui imports", () => {
  it("does not grow for components the kit already ships", () => {
    const counts: Record<string, number> = {};
    for (const name of twins) {
      const found = importers(name).length;
      if (found > 0) counts[name] = found;
    }
    for (const [name, found] of Object.entries(counts)) {
      expect(found, `@/shared/ui/${name}`).toBeLessThanOrEqual(
        LEGACY_ALLOWLIST[name] ?? 0,
      );
    }
  });

  it("keeps no legacy file once the kit ships the same component", () => {
    const legacy = readdirSync(LEGACY_DIR)
      .filter((n) => n.endsWith(".tsx"))
      .map((n) => n.replace(/\.tsx$/, ""))
      .filter((n) => twins.includes(n));
    for (const name of legacy) {
      expect(LEGACY_ALLOWLIST, `legacy ${name}.tsx`).toHaveProperty(name);
    }
  });
});
