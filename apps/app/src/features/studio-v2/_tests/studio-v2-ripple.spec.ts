import { expect, test, type Page } from "@playwright/test";

type Clip = { id: string; start: number; duration: number };
type Result = { duration: number; objects: Clip[] };

const clip = (id: string, start: number, duration: number) => ({
  id,
  kind: "text",
  text: id,
  start,
  duration,
});

/** Resizes clip `a` to `[start, duration]` in a document of `objects`, in the page, where the modules load. */
const resize = (
  page: Page,
  objects: object[],
  duration: number,
  resized: [number, number],
  ripple: boolean,
) =>
  page.evaluate(
    async ([objects, duration, resized, ripple]) => {
      const { placeRippled } =
        await import("/src/features/studio-v2/model/ripple.ts");
      const draft = { version: 2, duration, objects };
      const before = objects.find((o) => (o as Clip).id === "a") as object;
      const [start, length] = resized;
      placeRippled(
        { ...before, start, duration: length } as never,
        ripple,
      )(draft as never);
      return draft as unknown as Result;
    },
    [objects, duration, resized, ripple] as const,
  );

const timings = ({ objects }: Result) =>
  objects.map(({ id, start, duration }) => [id, start, duration]);

test.describe("ripple", () => {
  test.beforeEach(async ({ page }) => page.goto("/"));

  test("a clip made shorter from its end pulls the clips after it back, and the design with them", async ({
    page,
  }) => {
    const result = await resize(
      page,
      [clip("a", 0, 4), clip("b", 4, 3), clip("c", 1, 2)],
      7,
      [0, 2],
      true,
    );
    expect(timings(result)).toEqual([
      ["a", 0, 2],
      ["b", 2, 3],
      // Starts before the old end: not carried.
      ["c", 1, 2],
    ]);
    expect(result.duration).toBe(5);
  });

  test("a clip pulled past the design's end makes the design longer and pushes the rest on", async ({
    page,
  }) => {
    const result = await resize(
      page,
      [clip("a", 0, 4), clip("b", 4, 3)],
      7,
      [0, 6],
      true,
    );
    expect(timings(result)).toEqual([
      ["a", 0, 6],
      ["b", 6, 3],
    ]);
    expect(result.duration).toBe(9);
  });

  test("a design longer than its clips keeps its length when one is shortened", async ({
    page,
  }) => {
    const result = await resize(page, [clip("a", 0, 4)], 10, [0, 2], true);
    expect(result.duration).toBe(10);
  });

  test("a clip trimmed at its start leaves the others alone but still grows the design", async ({
    page,
  }) => {
    const result = await resize(
      page,
      [clip("a", 2, 3), clip("b", 5, 2)],
      7,
      [1, 4],
      false,
    );
    expect(timings(result)).toEqual([
      ["a", 1, 4],
      ["b", 5, 2],
    ]);
    expect(result.duration).toBe(7);
  });
});
