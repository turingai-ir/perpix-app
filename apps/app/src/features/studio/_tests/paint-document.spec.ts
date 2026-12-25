import { expect, test, type Page } from "@playwright/test";

// paintDocument reaches the object registry, which needs the bundler (icon JSON), so it runs in the page.
type Call = { name: string; args: unknown[] };
interface Painted {
  calls: Call[];
  alphas: number[];
  drawn: string[];
}

const paint = (page: Page, objects: object[], time: number): Promise<Painted> =>
  page.evaluate(
    async ({ objects: list, time: at }) => {
      const { paintDocument } =
        await import("/src/features/studio/model/paint-document.ts");
      const calls: Call[] = [];
      const alphas: number[] = [];
      const drawn: string[] = [];
      const painter = new Proxy(
        {},
        {
          get:
            (_t, name: string) =>
            (...args: unknown[]) =>
              void calls.push({ name, args }),
          set: (_t, name: string, value: number) => {
            if (name === "globalAlpha") alphas.push(value);
            return true;
          },
        },
      );
      const base = {
        kind: "icon",
        icon: "star",
        color: "#000",
        x: 100,
        y: 200,
        width: 40,
        height: 20,
        rotation: 0,
        start: 0,
        duration: 3,
        opacity: 1,
        animation: {},
      };
      const objects = list.map((o) => ({ ...base, ...o }));
      paintDocument(
        painter as never,
        { fps: 30, duration: 5, objects } as never,
        { width: 1000, height: 1000 },
        at,
        (_p, o) => void drawn.push((o as { id: string }).id),
      );
      return { calls, alphas, drawn };
    },
    { objects, time },
  );

const effect = (preset: string) => ({
  in: { preset, duration: 1, ease: "linear" },
});
const translateOf = (result: Painted) =>
  result.calls.find((c) => c.name === "translate")?.args;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("an object without animation is drawn at rest", async ({ page }) => {
  const result = await paint(page, [{ id: "a", opacity: 0.8 }], 1);
  expect(result.alphas).toEqual([0.8]);
  expect(translateOf(result)).toEqual([100, 200]);
  expect(result.calls.some((c) => c.name === "scale")).toBe(false);
});

test("a fade in at half way is half as solid", async ({ page }) => {
  const result = await paint(
    page,
    [{ id: "a", opacity: 0.5, animation: effect("fade") }],
    0.5,
  );
  expect(result.alphas[0]).toBeCloseTo(0.25);
});

test("a slide up starts one height below", async ({ page }) => {
  const result = await paint(
    page,
    [{ id: "a", animation: effect("slideUp") }],
    0,
  );
  expect(translateOf(result)).toEqual([100, 220]);
});

test("a zoom starts at half size", async ({ page }) => {
  const result = await paint(page, [{ id: "a", animation: effect("zoom") }], 0);
  expect(result.calls.find((c) => c.name === "scale")?.args).toEqual([
    0.5, 0.5,
  ]);
});

test("objects off their clip are skipped and the rest are drawn bottom first", async ({
  page,
}) => {
  const result = await paint(
    page,
    [{ id: "first" }, { id: "late", start: 4, duration: 1 }, { id: "second" }],
    1,
  );
  expect(result.drawn).toEqual(["first", "second"]);
});

test("a caption comes in together with the video it follows", async ({
  page,
}) => {
  const result = await paint(
    page,
    [
      { id: "v", kind: "video", animation: effect("zoom") },
      { id: "c", kind: "caption", videoId: "v", y: 300 },
    ],
    0.5,
  );
  // Half way in, both are at three quarters of their size, around the video's centre.
  const scales = result.calls.filter((c) => c.name === "scale");
  expect(scales.map((c) => c.args)).toEqual([
    [0.75, 0.75],
    [0.75, 0.75],
  ]);
  expect(result.alphas).toEqual([0.5, 0.5]);
  expect(
    result.calls.filter((c) => c.name === "translate").map((c) => c.args),
  ).toContainEqual([100, 275]);
});
