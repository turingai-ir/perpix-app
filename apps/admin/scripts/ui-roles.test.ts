import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const SRC = join(import.meta.dirname, "../src");

/** What the kit has a role for, so a page never picks a value of its own (UI kit standard, section 2). */
const FORBIDDEN: Record<string, RegExp> = {
  "a raw text size; use text-<role>":
    /(?<![\w-])text-(?:xs|sm|lg|xl|[2-4]xl)(?![\w/-])/,
  "a raw radius; use rounded-control, -card, -overlay or -panel":
    /(?<![\w-])rounded-(?:[stblre]-)?(?:md|lg|xl|[234]xl)(?![\w-])/,
  "a half step of the size grid":
    /(?<![\w-])(?:p[xytbse]?|m[xytbse]?|gap(?:-[xy])?|space-[xy]|size)-\d+\.5(?!\w)/,
  "a palette colour; use a semantic colour or a hue":
    /(?<![\w-])(?:text|bg|border|ring|from|to)-(?:slate|gray|zinc|red|green|amber|yellow|blue|emerald|violet|purple|sky|orange|rose|indigo|cyan|teal|pink|white|black)(?:-\d+)?(?![\w-])/,
  "a component layer of its own; use @perpix/ui": /@\/components\/ui/,
  "transition-all": /transition-all/,
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === "paraglide") return [];
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return /(?<!\.test)\.tsx?$/.test(name) ? [full] : [];
  });
}

describe("the panel uses the roles of the kit", () => {
  const sources = files(SRC).map(
    (file) => [relative(SRC, file), readFileSync(file, "utf8")] as const,
  );

  for (const [what, pattern] of Object.entries(FORBIDDEN)) {
    it(`never has ${what}`, () => {
      const found = sources.flatMap(([file, source]) =>
        source
          .split("\n")
          .flatMap((line, index) =>
            pattern.test(line) ? [`${file}:${index + 1}`] : [],
          ),
      );
      expect(found).toEqual([]);
    });
  }
});
