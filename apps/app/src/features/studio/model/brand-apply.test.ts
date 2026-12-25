import { normalizeTemplate } from "@perpix/caption-renderer";
import { describe, expect, it } from "vite-plus/test";

import type { BrandKit } from "../storage/brand-kit";
import { applyBrand, withBrand, type BrandPlan } from "./brand-apply";
import { EMPTY_DOCUMENT, parseDocument, versionOf } from "./document";

const kit: BrandKit = {
  version: 1,
  handle: "@myshop",
  logo: { src: "data:image/png;base64,AAAA", width: 400, height: 200 },
  colors: { primary: "#112233", onPrimary: "#ffffff", accent: "#ffcc00" },
  fontFamily: "Digi Darya",
};

const plan = (over: Partial<BrandPlan> = {}): BrandPlan => ({
  kit,
  choices: { logo: true, handle: true, captions: true },
  canvas: { width: 1080, height: 1920 },
  logoName: "لوگو",
  captionBands: [],
  ...over,
});

const fresh = () => ({ ...EMPTY_DOCUMENT, objects: [], duration: 12 });

const byRole = (document: ReturnType<typeof fresh>, role: string) =>
  (document.objects as { role?: string }[]).filter((o) => o.role === role);

describe("applyBrand", () => {
  it("puts a logo and a page name in the safe area, for the whole design", () => {
    const document = fresh();
    applyBrand(plan())(document);
    const [logo, handle] = document.objects;
    expect(logo).toMatchObject({ kind: "image", start: 0, duration: 12 });
    expect(logo!.width).toBeCloseTo(1080 * 0.18);
    expect(logo!.height).toBeCloseTo(logo!.width / 2);
    expect(logo!.x - logo!.width / 2).toBeCloseTo(1080 * 0.06);
    expect(logo!.y - logo!.height / 2).toBeCloseTo(1920 * 0.14);
    expect(handle).toMatchObject({ kind: "card", variant: "handle" });
    expect(handle!.y + handle!.height / 2).toBeCloseTo(1920 * 0.65);
    expect(handle!.x).toBe(540);
  });

  it("is idempotent: applying twice gives the same design", () => {
    const document = fresh();
    applyBrand(plan())(document);
    const once = structuredClone(document);
    applyBrand(plan())(document);
    expect(document).toEqual(once);
  });

  it("keeps a logo where the user moved it, and updates its picture", () => {
    const document = fresh();
    applyBrand(plan())(document);
    document.objects[0] = { ...document.objects[0]!, x: 700, y: 900 };
    const src = "data:image/webp;base64,BBBB";
    applyBrand(plan({ kit: { ...kit, logo: { ...kit.logo!, src } } }))(
      document,
    );
    expect(byRole(document, "logo")).toHaveLength(1);
    expect(document.objects[0]).toMatchObject({ x: 700, y: 900, src });
  });

  it("moves the page name up when captions stand where it would", () => {
    const document = fresh();
    applyBrand(plan({ captionBands: [{ top: 1100, bottom: 1250 }] }))(document);
    const [logo, handle] = document.objects;
    expect(handle!.y).toBeCloseTo(logo!.y);
    expect(handle!.x + handle!.width / 2).toBeCloseTo(1080 * 0.84);
  });

  it("uses small margins on a frame that is not tall", () => {
    const document = fresh();
    applyBrand(plan({ canvas: { width: 1600, height: 900 } }))(document);
    const logo = document.objects[0]!;
    expect(logo.x - logo.width / 2).toBeCloseTo(1600 * 0.04);
  });

  it("leaves out what is switched off or missing", () => {
    const document = fresh();
    applyBrand(
      plan({
        kit: { ...kit, logo: undefined },
        choices: { logo: true, handle: false, captions: false },
      }),
    )(document);
    expect(document.objects).toEqual([]);
  });

  it("is read back by the parser and saved as the new version", () => {
    const document = fresh();
    applyBrand(plan())(document);
    const read = parseDocument(JSON.parse(JSON.stringify(document)), 3);
    expect(read.objects.map((o) => o.kind)).toEqual(["image", "card"]);
    expect(versionOf(read)).toBe(3);
  });
});

describe("withBrand", () => {
  it("changes only the accent and the font", () => {
    const before = normalizeTemplate({});
    const after = withBrand(before, kit);
    expect(after.states.active.color).toBe("#ffcc00");
    expect(after.roles.key?.color).toBe("#ffcc00");
    expect(after.base.font.family).toBe("Digi Darya");
    expect(after.base.fill).toEqual(before.base.fill);
    expect(after.layout).toEqual(before.layout);
    expect(withBrand(after, kit)).toEqual(after);
  });
});
