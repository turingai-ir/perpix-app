import { describe, expect, it } from "vite-plus/test";

import {
  DEFAULT_TEMPLATE,
  MAX_ROLES,
  speakerRole,
  type CaptionWord,
} from "@perpix/caption-renderer";

import {
  SPEAKER_COLORS,
  speakerColor,
  speakersOf,
  withSpeakerColor,
  withSpeakerRoles,
  withWordSpeaker,
} from "./speakers";

const word = (text: string, speaker?: string): CaptionWord => ({
  text,
  startMs: 0,
  endMs: 100,
  ...(speaker ? { speaker } : {}),
});

describe("speakersOf", () => {
  it("lists each speaker once, in the order they first speak", () => {
    const words = [word("a", "2"), word("b", "1"), word("c", "2"), word("d")];

    expect(speakersOf(words)).toEqual(["2", "1"]);
  });

  it("is empty when nobody was told apart", () => {
    expect(speakersOf([word("a"), word("b")])).toEqual([]);
  });
});

describe("withSpeakerRoles", () => {
  it("gives each speaker a role with a colour of their own", () => {
    const words = [word("a", "1"), word("b", "2")];

    const { roles } = withSpeakerRoles(DEFAULT_TEMPLATE, words);

    expect(roles[speakerRole("1")]?.color).toBe(SPEAKER_COLORS[0]);
    expect(roles[speakerRole("2")]?.color).toBe(SPEAKER_COLORS[1]);
  });

  it("changes nothing for one speaker, who needs no telling apart", () => {
    const words = [word("a", "1"), word("b", "1")];

    expect(withSpeakerRoles(DEFAULT_TEMPLATE, words)).toBe(DEFAULT_TEMPLATE);
  });

  it("keeps a speaker's role the template already has", () => {
    const template = withSpeakerColor(DEFAULT_TEMPLATE, "1", "#123456");

    const result = withSpeakerRoles(template, [word("a", "1"), word("b", "2")]);

    expect(speakerColor(result, "1")).toBe("#123456");
  });

  it("never fills the template past the roles it can hold", () => {
    const full = {
      ...DEFAULT_TEMPLATE,
      roles: Object.fromEntries(
        Array.from({ length: MAX_ROLES }, (_, index) => [`r${index}`, {}]),
      ),
    };

    const result = withSpeakerRoles(full, [word("a", "1"), word("b", "2")]);

    expect(Object.keys(result.roles)).toHaveLength(MAX_ROLES);
  });
});

describe("a speaker's colour", () => {
  it("is read from and written to the speaker's role", () => {
    const template = withSpeakerColor(DEFAULT_TEMPLATE, "2", "#abcdef");

    expect(speakerColor(template, "2")).toBe("#abcdef");
    expect(speakerColor(template, "1")).toBeUndefined();
  });
});

describe("withWordSpeaker", () => {
  it("moves one word to another speaker and leaves the rest", () => {
    const words = [word("a", "1"), word("b", "1")];

    const result = withWordSpeaker(words, 1, "2");

    expect(result.map((x) => x.speaker)).toEqual(["1", "2"]);
    expect(words[1]?.speaker).toBe("1");
  });
});
