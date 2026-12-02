import { expect, test, type Page } from "@playwright/test";

// These modules reach the object registry, which needs the bundler (icon JSON), so they run in the page.
const evaluate = <T>(page: Page, body: string): Promise<T> =>
  page.evaluate(async (code) => {
    const doc = await import("/src/features/studio-v2/model/document.ts");
    const cmd = await import("/src/features/studio-v2/model/design-command.ts");
    const text =
      await import("/src/features/studio-v2/objects/text/text-model.ts");
    return new Function(
      "doc",
      "cmd",
      "text",
      `return (async () => { ${code} })()`,
    )(doc, cmd, text);
  }, body) as Promise<T>;

const ICON = `const icon = { id: "a", kind: "icon", icon: "star", color: "#000000", x: 10, y: 10, width: 50, height: 50, rotation: 0, start: 0, duration: 3 };`;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test.describe("parseDocument", () => {
  test("a version 1 document gains fps, opacity and animation", async ({
    page,
  }) => {
    const result = await evaluate<{
      fps: number;
      opacity: number;
      animation: unknown;
    }>(
      page,
      `${ICON} const d = doc.parseDocument({ duration: 5, objects: [icon] }, 1);
       return { fps: d.fps, opacity: d.objects[0].opacity, animation: d.objects[0].animation };`,
    );
    expect(result).toEqual({ fps: 30, opacity: 1, animation: {} });
  });

  test("fps outside the allowed ones falls back, allowed ones stay", async ({
    page,
  }) => {
    const result = await evaluate<number[]>(
      page,
      `return [doc.parseDocument({ fps: 45 }, 2).fps, doc.parseDocument({ fps: 60 }, 2).fps, doc.parseDocument(null).objects.length];`,
    );
    expect(result).toEqual([30, 60, 0]);
  });

  test("an object of an unknown kind is dropped and the rest stay", async ({
    page,
  }) => {
    const count = await evaluate<number>(
      page,
      `${ICON} return doc.parseDocument({ duration: 5, objects: [{ ...icon, kind: "video" }, icon] }, 2).objects.length;`,
    );
    expect(count).toBe(1);
  });

  test("only versions up to the editor's are supported", async ({ page }) => {
    const result = await evaluate<boolean[]>(
      page,
      `return [1, 2, 3, 0].map(doc.isSupportedVersion);`,
    );
    expect(result).toEqual([true, true, false, false]);
  });
});

test("an old text object parses with defaults and opacity is bounded", async ({
  page,
}) => {
  const result = await evaluate<{
    opacity: number;
    animation: unknown;
    tooSolid: boolean;
  }>(
    page,
    `const old = { id: "t", kind: "text", text: "hi", fontSize: 20, color: "#000", x: 1, y: 1, width: 10, height: 10, rotation: 0, start: 0, duration: 3 };
     const parsed = text.textObjectSchema.parse(old);
     return { opacity: parsed.opacity, animation: parsed.animation, tooSolid: text.textObjectSchema.safeParse({ ...old, opacity: 1.2 }).success };`,
  );
  expect(result).toEqual({ opacity: 1, animation: {}, tooSolid: false });
});

test.describe("commands", () => {
  const SETUP = `${ICON}
    const canvas = { width: 1080, height: 1080 };
    const fresh = () => doc.parseDocument({ duration: 5, objects: [icon] }, 2);
    const run = (draft, commands) => {
      const parsed = cmd.parseCommands(commands);
      if (!parsed.ok) throw new Error(parsed.error);
      cmd.commandsRecipe(parsed.commands, canvas)(draft);
      return draft;
    };`;

  test("animate sets, keeps and removes effects", async ({ page }) => {
    const result = await evaluate<{
      preset: string;
      ease: string;
      removed: unknown;
      kept: string;
    }>(
      page,
      `${SETUP}
       const d = run(fresh(), [{ op: "animate", id: "a", in: { preset: "fade", duration: 0.5 }, out: { preset: "zoom", duration: 1 } }]);
       const first = d.objects[0].animation.in;
       run(d, [{ op: "animate", id: "a", in: null }]);
       return { preset: first.preset, ease: first.ease, removed: d.objects[0].animation.in ?? null, kept: d.objects[0].animation.out.preset };`,
    );
    expect(result).toEqual({
      preset: "fade",
      ease: "easeOut",
      removed: null,
      kept: "zoom",
    });
  });

  test("an unknown preset or an opacity above 1 rejects the whole reply", async ({
    page,
  }) => {
    const result = await evaluate<boolean[]>(
      page,
      `return [
        cmd.parseCommands([{ op: "animate", id: "a", in: { preset: "spin", duration: 1 } }]).ok,
        cmd.parseCommands([{ op: "update", id: "a", patch: { opacity: 2 } }]).ok,
      ];`,
    );
    expect(result).toEqual([false, false]);
  });

  test("animate on a missing id changes nothing and the other commands still apply", async ({
    page,
  }) => {
    const result = await evaluate<{ opacity: number; animation: unknown }>(
      page,
      `${SETUP}
       const d = run(fresh(), [{ op: "animate", id: "zzz", in: { preset: "fade", duration: 1 } }, { op: "update", id: "a", patch: { opacity: 0.4 } }]);
       return { opacity: d.objects[0].opacity, animation: d.objects[0].animation };`,
    );
    expect(result).toEqual({ opacity: 0.4, animation: {} });
  });
});
