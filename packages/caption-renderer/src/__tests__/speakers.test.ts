import { describe, expect, it } from "vite-plus/test";
import { DEFAULT_TEMPLATE } from "../template";
import { NORMAL_ROLE, roleOf, speakerRole, MAX_SPEAKER_ROLES } from "../roles";
import { buildPages, type CaptionWord } from "../words";
import type { CaptionTemplate } from "../template";

const word = (text: string, at: number, speaker?: string): CaptionWord => ({
  text,
  startMs: at * 200,
  endMs: at * 200 + 150,
  ...(speaker ? { speaker } : {}),
});

const withSpeakerRoles = (): CaptionTemplate => ({
  ...DEFAULT_TEMPLATE,
  roles: {
    key: { weight: 900 },
    [speakerRole("1")]: { color: "#00e5ff" },
    [speakerRole("2")]: { color: "#ff4d6d" },
  },
});

describe("pages of speakers", () => {
  it("a page never holds the words of two speakers", () => {
    const words = [
      word("سلام", 0, "1"),
      word("چطوری", 1, "1"),
      word("خوبم", 2, "2"),
      word("ممنون", 3, "2"),
    ];

    const pages = buildPages(words, 6);

    expect(pages.map((page) => page.words.map((x) => x.text))).toEqual([
      ["سلام", "چطوری"],
      ["خوبم", "ممنون"],
    ]);
  });

  it("words with no speaker are paged as before", () => {
    const words = [word("a", 0), word("b", 1), word("c", 2)];

    expect(buildPages(words, 6).map((page) => page.words.length)).toEqual([3]);
  });
});

describe("the role of a speaker's word", () => {
  const page = { words: [], startMs: 0, endMs: 1 };

  it("is the speaker's own role when the template has one", () => {
    const template = withSpeakerRoles();

    expect(roleOf(word("a", 0, "2"), page, template)).toBe(speakerRole("2"));
  });

  it("is the normal role when the template has none for that speaker", () => {
    expect(roleOf(word("a", 0, "3"), page, withSpeakerRoles())).toBe(
      NORMAL_ROLE,
    );
    expect(roleOf(word("a", 0, "1"), page, DEFAULT_TEMPLATE)).toBe(NORMAL_ROLE);
  });

  it("gives way to a key word and to a role set by hand", () => {
    const template = withSpeakerRoles();

    expect(
      roleOf({ ...word("a", 0, "1"), emphasis: true }, page, template),
    ).toBe("key");
    expect(
      roleOf({ ...word("a", 0, "1"), role: speakerRole("2") }, page, template),
    ).toBe(speakerRole("2"));
  });

  it("names the roles of at most as many speakers as a template can hold", () => {
    expect(MAX_SPEAKER_ROLES).toBeGreaterThanOrEqual(2);
    expect(speakerRole("1")).toBe("speaker1");
  });
});
