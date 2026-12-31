import { describe, expect, it } from "vite-plus/test";

import fa from "@/shared/i18n/locales/fa.json";

const textsOf = (value: unknown, path: string): [string, string][] => {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    textsOf(child, path ? `${path}.${key}` : key),
  );
};

const texts = textsOf(fa.features.studio, "");
const breaking = (rule: RegExp) => texts.filter(([, text]) => rule.test(text));

// JavaScript's \b does not know Persian letters.
const word = (list: string) =>
  new RegExp(`(?<![\\p{L}\\u200c])(?:${list})(?![\\p{L}\\u200c])`, "u");

describe("the studio's texts", () => {
  it("call what the user makes a video, by one name", () => {
    expect(breaking(word("طرح|طرحت|پروژه|پروژهٔ|المان|بوم"))).toEqual([]);
  });

  it("talk to the user in one informal voice", () => {
    expect(
      breaking(
        word(
          "کنید|است|هستید|می‌شود|می‌شوند|نمی‌شود|می‌کند|می‌کنند|می‌دهد|می‌تواند|نمی‌تواند|می‌توانید|را|شما|شوید|شده است",
        ),
      ),
    ).toEqual([]);
  });

  it("write numbers with Persian digits", () => {
    // Names of formats and versions keep their own spelling.
    const named = /MP4|WOFF2|iOS 16\.4|\{\{\w+\}\}/g;
    expect(
      texts.filter(([, text]) => /\d/.test(text.replace(named, ""))),
    ).toEqual([]);
  });
});
