import {
  normalizeTemplate,
  roleOf,
  type CaptionWord,
} from "@perpix/caption-renderer";
import { describe, expect, it } from "vite-plus/test";

import { highlightSchema } from "../caption-model";
import {
  applyKeyWords,
  canUndo,
  undoKeyWords,
  undoOf,
  withKeyRole,
  withoutAddedKeyRole,
} from "./key-words";

const word = (text: string, extra: Partial<CaptionWord> = {}): CaptionWord => ({
  text,
  startMs: 0,
  endMs: 100,
  ...extra,
});

describe("applying key words", () => {
  it("marks the chosen words and keeps the others out of the template's own rules", () => {
    const next = applyKeyWords([word("الف"), word("ب"), word("ج")], [1]);

    expect(next[1]).toEqual(word("ب", { emphasis: true }));
    expect(next[0]).toEqual(word("الف", { role: "normal" }));
    expect(next[2]).toEqual(word("ج", { role: "normal" }));
  });

  it("clears the key marks of an earlier run", () => {
    const earlier = [
      word("الف", { emphasis: true }),
      word("ب", { role: "normal" }),
    ];

    const next = applyKeyWords(earlier, [1]);

    expect(next[0]?.emphasis).toBeUndefined();
    expect(next[0]?.role).toBe("normal");
    expect(next[1]).toEqual(word("ب", { emphasis: true }));
  });

  it("leaves a word the user gave a role of their own", () => {
    const own = word("الف", { role: "accent", emoji: "🔥" });

    expect(applyKeyWords([own, word("ب")], [0, 1])[0]).toBe(own);
    expect(applyKeyWords([own, word("ب")], [])[0]).toBe(own);
  });

  it("keeps the time and the emoji of every word", () => {
    const next = applyKeyWords(
      [word("الف", { emoji: "🔥", startMs: 10, endMs: 90 })],
      [0],
    );

    expect(next[0]).toEqual({
      text: "الف",
      startMs: 10,
      endMs: 90,
      emoji: "🔥",
      emphasis: true,
    });
  });

  it("changes nothing when no word is asked and there are none", () => {
    expect(applyKeyWords([], [])).toEqual([]);
  });

  it("is drawn the way the renderer reads it: only the chosen word is a key word", () => {
    const template = withKeyRole(
      normalizeTemplate({ roleRules: [{ role: "key", when: "longest" }] }),
    );
    const words = applyKeyWords(
      [word("کوتاه"), word("بلندترین"), word("ب")],
      [0],
    );
    const page = { words, startMs: 0, endMs: 300 };

    expect(words.map((item) => roleOf(item, page, template))).toEqual([
      "key",
      "normal",
      "normal",
    ]);
  });
});

describe("the key style", () => {
  it("gives a template with no key role a visible one", () => {
    const template = withKeyRole(normalizeTemplate(undefined));

    expect(template.roles.key).toMatchObject({
      scale: expect.any(Number),
      weight: expect.any(Number),
    });
    expect(template.roles.key?.color).toBeTruthy();
  });

  it("leaves a key role the template already has", () => {
    const own = normalizeTemplate({
      roles: { key: { color: "#ff0000", scale: 1.5 } },
    });

    expect(withKeyRole(own)).toBe(own);
  });
});

describe("taking a highlight back", () => {
  const before = [
    word("الف", { emphasis: true }),
    word("ب"),
    word("ج", { role: "accent" }),
    word("د"),
  ];

  it("restores only the marks the run changed, however the text was edited since", () => {
    const after = applyKeyWords(before, [1]);
    const undo = undoOf(before, after, false);
    const edited = after.map((item) => ({
      ...item,
      text: `${item.text}!`,
      startMs: 5,
    }));

    const back = undoKeyWords(edited, undo);

    expect(
      back.map((item) => [item.text, item.emphasis, item.role, item.startMs]),
    ).toEqual([
      ["الف!", true, undefined, 5],
      ["ب!", undefined, undefined, 5],
      ["ج!", undefined, "accent", 5],
      ["د!", undefined, undefined, 5],
    ]);
  });

  it("holds only the words that changed, so it stays small", () => {
    const after = applyKeyWords(before, [0, 3]);

    expect(undoOf(before, after, false).words.map(([index]) => index)).toEqual([
      1, 3,
    ]);
  });

  it("is offered while the marks are as the run left them, and not after a change of them", () => {
    const after = applyKeyWords(before, [1]);
    const undo = undoOf(before, after, false);

    expect(canUndo(after, undo)).toBe(true);
    expect(canUndo(setMark(after), undo)).toBe(false);
    expect(canUndo(after.slice(1), undo)).toBe(false);
    expect(canUndo(after, undefined)).toBe(false);
  });

  it("survives being saved with the design and read back", () => {
    const after = applyKeyWords(before, [1]);
    const stored = JSON.parse(
      JSON.stringify({ density: "high", undo: undoOf(before, after, true) }),
    );

    const read = highlightSchema.parse(stored);

    expect(read.density).toBe("high");
    expect(canUndo(after, read.undo)).toBe(true);
  });

  it("takes the added key style off again, but only while it is the one that was added", () => {
    const plain = normalizeTemplate(undefined);
    const given = withKeyRole(plain);

    expect(withoutAddedKeyRole(given).roles.key).toBeUndefined();
    const own = normalizeTemplate({ roles: { key: { color: "#ff0000" } } });
    expect(withoutAddedKeyRole(own)).toBe(own);
  });
});

const setMark = (words: CaptionWord[]) => [
  { ...words[0]!, emphasis: true as const },
  ...words.slice(1),
];
