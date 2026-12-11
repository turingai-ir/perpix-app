import { describe, expect, it } from "vite-plus/test";

import type { CaptionWord } from "@perpix/caption-renderer";

import cases from "./word-edit-cases.json";
import { retimeSlice } from "./caption-retime";
import { wordCorrections } from "./dictionary/corrections";

interface ServerWord {
  text: string;
  start_ms: number;
  end_ms: number;
  emphasis?: boolean;
  role?: string;
  emoji?: string;
  speaker?: string;
}

const word = ({
  text,
  start_ms,
  end_ms,
  ...marks
}: ServerWord): CaptionWord => ({
  text,
  startMs: start_ms,
  endMs: end_ms,
  ...marks,
});

/**
 * The same cases are checked by the server's tests (`tests/fixtures/studio/word_edit_cases.json` in the API
 * repository): the web app and the server must answer an edit the same way, or a caption looks different on
 * each app. Change the file in both places, from the server's.
 */
describe("editing words, the same as the server", () => {
  it.each(cases.retime.map((item, index) => [index, item] as const))(
    "retimes case %i",
    (_, item) => {
      const result = retimeSlice(
        item.old.map(word),
        item.text.split(" "),
        {
          before: item.before_ms ?? 0,
          after: item.after_ms ?? Number.POSITIVE_INFINITY,
        },
        item.min_ms,
      );

      expect(result).toEqual(item.expected.map(word));
    },
  );

  it.each(cases.corrections.map((item, index) => [index, item] as const))(
    "finds the corrections of case %i",
    (_, item) => {
      const found = wordCorrections(item.before, item.after);

      expect(
        found.map(({ heard, preferred }) => ({ heard, preferred })),
      ).toEqual(item.expected);
    },
  );
});
