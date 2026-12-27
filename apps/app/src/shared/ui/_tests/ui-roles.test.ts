import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const SRC = join(import.meta.dirname, "../../..");

/** Not on a page of the app: no route reaches them. A file that comes into use has to leave this list. */
const UNREACHED = [
  "features/boot-splash/",
  "features/dashboard/components/dashboard-account",
  "features/dashboard/components/dashboard-activity.tsx",
  "features/dashboard/components/dashboard-creation-stations.tsx",
  "features/dashboard/components/dashboard-metric-card.tsx",
  "features/dashboard/components/dashboard-models.tsx",
  "features/dashboard/components/dashboard-transactions.tsx",
  "features/user/components/settings/onboarding-reset-settings.tsx",
  "pages/design-preview/",
  "shared/ui/command.tsx",
  "shared/ui/drawer.tsx",
  "shared/ui/input-group.tsx",
];

/** What the kit has a role for, so a page never picks a value of its own (UI kit standard, section 2). */
const FORBIDDEN: Record<string, RegExp> = {
  "a raw text size; use text-<role>":
    /(?<![\w-])text-(?:xs|sm|lg|xl|[2-4]xl)(?![\w/-])/,
  "a raw radius; use rounded-control, -card, -overlay or -panel":
    /(?<![\w-])rounded-(?:[stblre]-)?(?:md|lg|xl|[234]xl)(?![\w-])/,
  "a half step of the size grid":
    /(?<![\w-])(?:p[xytbse]?|m[xytbse]?|gap(?:-[xy])?|space-[xy]|size)-\d+\.5(?!\w)/,
  "a media accent; use a hue": /(?:image|video)-accent/,
  "transition-all": /transition-all/,
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    if (name === "_tests" || name === "paraglide") return [];
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return /(?<!\.test)\.tsx?$/.test(name) ? [full] : [];
  });
}

describe("pages use the roles of the kit", () => {
  const sources = files(SRC)
    .map((file) => [relative(SRC, file), readFileSync(file, "utf8")] as const)
    .filter(([file]) => !UNREACHED.some((path) => file.startsWith(path)));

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
