import { describe, expect, it } from "vite-plus/test";

/** Control sizes come from the UI kit's touch scale (`h-touch`, `size-touch`), so the whole app moves together. */
const HAND_SIZED =
  /(?<=[\s"'`:])(?:h-11|min-h-11|min-w-11|size-11)(?=[\s"'`])/g;

const sources = import.meta.glob<string>(
  [
    "../../**/*.tsx",
    "!../../**/_tests/**",
    "!../../**/*.test.tsx",
    // The design preview is a sketch page of its own.
    "!../../pages/design-preview/**",
  ],
  { query: "?raw", import: "default", eager: true },
);

describe("touch scale", () => {
  it("is not written by hand anywhere in the app", () => {
    expect(Object.keys(sources).length).toBeGreaterThan(100);
    const found = Object.entries(sources).flatMap(([file, source]) =>
      (source.match(HAND_SIZED) ?? []).map((size) => `${file}: ${size}`),
    );
    expect(found).toEqual([]);
  });
});
