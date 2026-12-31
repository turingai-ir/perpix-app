import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const store = new Map<string, unknown>();
let broken = false;

vi.mock("./local-store", () => ({
  localStore: {
    getGlobal: async (name: string) => store.get(name),
    putGlobal: async (name: string, value: unknown) => {
      if (broken) throw new Error("full");
      store.set(name, value);
    },
    removeGlobal: async (name: string) => {
      store.delete(name);
    },
  },
}));

const { forgetBrand, loadBrand, removeBrand, saveBrand } =
  await import("./brand-kit");

const kit = {
  version: 1 as const,
  handle: "@a",
  colors: { primary: "#000000", onPrimary: "#ffffff", accent: "#ff0000" },
};

describe("brand kit", () => {
  beforeEach(() => {
    store.clear();
    forgetBrand();
    broken = false;
  });

  it("keeps and removes a kit", async () => {
    expect(await saveBrand(kit)).toBe(true);
    expect(await loadBrand()).toEqual(kit);
    await removeBrand();
    expect(await loadBrand()).toBeNull();
  });

  it("treats a damaged or unknown kit as none", async () => {
    store.set("brand", { ...kit, version: 2 });
    expect(await loadBrand()).toBeNull();
    store.set("brand", "nonsense");
    expect(await loadBrand()).toBeNull();
  });

  it("lasts for the visit when it cannot be kept, until sign-out", async () => {
    broken = true;
    expect(await saveBrand(kit)).toBe(false);
    expect(await loadBrand()).toEqual(kit);
    forgetBrand();
    expect(await loadBrand()).toBeNull();
  });

  it("accepts optional placement, opacity, scale, shopName and ctaText", async () => {
    const extended = {
      ...kit,
      shopName: "فروشگاه نمونه",
      ctaText: "سفارش سریع",
      logoPosition: "bottom-right" as const,
      logoScale: 1.25,
      logoOpacity: 0.75,
    };
    expect(await saveBrand(extended)).toBe(true);
    expect(await loadBrand()).toEqual(extended);
  });
});
