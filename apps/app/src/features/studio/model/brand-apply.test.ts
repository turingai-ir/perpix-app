import { normalizeTemplate } from "@perpix/caption-renderer";
import { describe, expect, it } from "vite-plus/test";

import type { BrandKit } from "../storage/brand-kit";
import { applyReady, withBrand, type ReadyPlan } from "./brand-apply";
import { EMPTY_DOCUMENT, parseDocument, versionOf } from "./document";

const kit: BrandKit = {
  version: 1,
  handle: "@myshop",
  logo: { src: "data:image/png;base64,AAAA", width: 400, height: 200 },
  colors: { primary: "#112233", onPrimary: "#ffffff", accent: "#ffcc00" },
  fontFamily: "Digi Darya",
  delivery: "ارسال به سراسر کشور",
};

const words = {
  unit: "تومان",
  offLabel: "تخفیف",
  order: "برای سفارش دایرکت بده",
};

const plan = (over: Partial<ReadyPlan> = {}): ReadyPlan => ({
  kit,
  product: { price: 120_000, title: "کیف" },
  words,
  canvas: { width: 1080, height: 1920 },
  logoName: "لوگو",
  captionBands: [],
  captions: true,
  ...over,
});

const fresh = () => ({ ...EMPTY_DOCUMENT, objects: [], duration: 12 });
type Doc = ReturnType<typeof fresh>;
type Placed = {
  role?: string;
  variant?: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

const byRole = (document: Doc, role: string) =>
  (document.objects as unknown as Placed[]).filter((o) => o.role === role);
const one = (document: Doc, role: string) => byRole(document, role)[0]!;

describe("applyReady", () => {
  it("puts the logo, the order strip and the price on the whole design", () => {
    const document = fresh();
    applyReady(plan())(document);
    expect(document.objects.map((o) => (o as Placed).role)).toEqual([
      "logo",
      "order",
      "price",
    ]);
    for (const object of document.objects) {
      expect(object).toMatchObject({ start: 0, duration: 12 });
    }
    expect(one(document, "order")).toMatchObject({
      title: "برای سفارش دایرکت بده",
      text: "@myshop",
      note: "ارسال به سراسر کشور",
      fill: "#112233",
      x: 540,
    });
    const strip = one(document, "order");
    expect(strip.y + strip.height / 2).toBeCloseTo(1920 * 0.65);
    expect(one(document, "price")).toMatchObject({
      variant: "price",
      title: "کیف",
      price: 120_000,
    });
  });

  it("names the number beside the page when the order is not by direct", () => {
    const document = fresh();
    const order = { channel: "whatsapp", contact: "09120000000" } as const;
    applyReady(plan({ kit: { ...kit, order } }))(document);
    expect(one(document, "order")).toMatchObject({
      text: "09120000000 · @myshop",
    });
  });

  it("is idempotent, and only the price changes for the next price", () => {
    const document = fresh();
    applyReady(plan())(document);
    const once = structuredClone(document);
    applyReady(plan())(document);
    expect(document).toEqual(once);
    applyReady(plan({ product: { price: 90_000, oldPrice: 120_000 } }))(
      document,
    );
    expect(byRole(document, "price")).toHaveLength(1);
    expect(one(document, "price")).toMatchObject({
      variant: "discount",
      price: 90_000,
      oldPrice: 120_000,
    });
  });

  it("takes a price card added by hand as the price, and drops an emptied one", () => {
    const document = fresh();
    applyReady(plan())(document);
    delete (document.objects[2] as Placed).role;
    applyReady(plan({ product: { price: 5000 } }))(document);
    expect(document.objects).toHaveLength(3);
    applyReady(plan({ product: {} }))(document);
    expect(document.objects.map((o) => (o as Placed).role)).toEqual([
      "logo",
      "order",
    ]);
  });

  it("replaces the page name an earlier version put", () => {
    const document = fresh();
    applyReady(plan({ product: {} }))(document);
    (document.objects[1] as Placed).role = "handle";
    applyReady(plan({ product: {} }))(document);
    expect(byRole(document, "handle")).toEqual([]);
    expect(byRole(document, "order")).toHaveLength(1);
  });

  it("moves the strip up under the logo, and the price under it, when captions are low", () => {
    const document = fresh();
    applyReady(plan({ captionBands: [{ top: 1000, bottom: 1250 }] }))(document);
    const logo = one(document, "logo");
    const strip = one(document, "order");
    const price = one(document, "price");
    expect(strip.y - strip.height / 2).toBeGreaterThanOrEqual(
      logo.y + logo.height / 2,
    );
    expect(price.y - price.height / 2).toBeGreaterThanOrEqual(
      strip.y + strip.height / 2,
    );
  });

  it("keeps a logo where the user moved it", () => {
    const document = fresh();
    applyReady(plan())(document);
    document.objects[0] = { ...document.objects[0]!, x: 700, y: 900 };
    applyReady(plan())(document);
    expect(document.objects[0]).toMatchObject({ x: 700, y: 900 });
  });

  it("is read back by the parser", () => {
    const document = fresh();
    applyReady(plan())(document);
    const read = parseDocument(JSON.parse(JSON.stringify(document)), 3);
    expect(read.objects.map((o) => o.kind)).toEqual(["image", "card", "card"]);
    expect(versionOf(read)).toBe(3);
  });

  it("places the logo in the chosen corner with scale and opacity", () => {
    const document = fresh();
    applyReady(
      plan({
        kit: {
          ...kit,
          logoPosition: "top-right",
          logoScale: 1.2,
          logoOpacity: 0.65,
        },
        repositionLogo: true,
      }),
    )(document);
    const logo = one(document, "logo") as Placed & { opacity?: number };
    expect(logo.x).toBeGreaterThan(540);
    expect(logo.y).toBeLessThan(960);
    expect(logo.opacity).toBeCloseTo(0.65);
  });

  it("uses custom CTA text and shop name on the order strip", () => {
    const document = fresh();
    applyReady(
      plan({
        kit: {
          ...kit,
          shopName: "آناهیتا",
          ctaText: "موجودی محدود — سفارش",
        },
      }),
    )(document);
    expect(one(document, "order")).toMatchObject({
      title: "موجودی محدود — سفارش",
      text: "آناهیتا · @myshop",
    });
  });

  it("respects includeLogo and includeOrder flags", () => {
    const document = fresh();
    applyReady(plan({ includeLogo: false, includeOrder: false }))(document);
    expect(document.objects.map((o) => (o as Placed).role)).toEqual(["price"]);
  });

  it("leaves existing product price cards untouched when product is omitted", () => {
    const document = fresh();
    applyReady(plan({ product: { price: 120_000, title: "کیف" } }))(document);
    applyReady(plan({ product: undefined }))(document);
    expect(byRole(document, "price")).toHaveLength(1);
    expect(one(document, "price")).toMatchObject({
      variant: "price",
      title: "کیف",
      price: 120_000,
    });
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
