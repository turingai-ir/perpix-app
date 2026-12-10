import { describe, expect, it } from "vite-plus/test";

import { parsePairs } from "./pairs";

describe("pasted dictionary pairs", () => {
  it("reads one pair per line with an arrow, a comma or a tab", () => {
    expect(
      parsePairs(
        "پر پیکس => PerPix\nکلاد، Claude\nجی پی تی\tGPT\nان ایت ان,n8n",
      ),
    ).toEqual([
      { heard: "پر پیکس", preferred: "PerPix" },
      { heard: "کلاد", preferred: "Claude" },
      { heard: "جی پی تی", preferred: "GPT" },
      { heard: "ان ایت ان", preferred: "n8n" },
    ]);
  });

  it("skips blank lines and lines without both sides", () => {
    expect(parsePairs("\n  \nفقط یک طرف\n=> x\ny =>\nالف => B")).toEqual([
      { heard: "الف", preferred: "B" },
    ]);
  });

  it("trims every side and ignores a line that changes nothing", () => {
    expect(parsePairs("  الف  =>  B  \nسلام => سلام")).toEqual([
      { heard: "الف", preferred: "B" },
    ]);
  });

  it("keeps at most the number of pairs the server accepts", () => {
    const text = Array.from({ length: 700 }, (_, n) => `a${n} => B${n}`).join(
      "\n",
    );

    expect(parsePairs(text)).toHaveLength(500);
  });
});
