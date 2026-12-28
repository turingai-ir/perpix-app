import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const store = new Map<string, unknown>();
vi.mock("../storage/local-store", () => ({
  localStore: {
    getGlobal: async (name: string) => store.get(name),
    putGlobal: async (name: string, value: unknown) => {
      store.set(name, value);
    },
    removeGlobal: async (name: string) => {
      store.delete(name);
    },
  },
}));

let server: { brand: unknown; preferences: Record<string, unknown> };
let offline = false;
const patch = vi.fn(async (changes: object) => {
  if (offline) throw new Error("offline");
  server = { ...server, ...changes };
});
vi.mock("./settings-api", () => ({
  fetchSettings: async () => {
    if (offline) throw new Error("offline");
    return server;
  },
  patchSettings: (changes: object) => patch(changes),
}));
vi.mock("./export-quality-pref", () => ({
  storedExportQuality: () => "high",
  rememberExportQuality: vi.fn(),
}));

let storedGoal: string | null = null;
vi.mock("./content-goal-pref", () => ({
  storedContentGoal: () => storedGoal,
  rememberContentGoal: (goal: string) => {
    storedGoal = goal;
  },
}));

const { dropBrand, keepBrand, keepPreferencesNow, syncSettings } =
  await import("./settings-sync");
const { forgetBrand, loadBrand, saveBrand } =
  await import("../storage/brand-kit");

const kit = {
  version: 1 as const,
  handle: "@a",
  colors: { primary: "#000000", onPrimary: "#ffffff", accent: "#ff0000" },
};

describe("brand on the account", () => {
  beforeEach(() => {
    store.clear();
    forgetBrand();
    server = { brand: null, preferences: {} };
    storedGoal = null;
    offline = false;
    patch.mockClear();
  });

  it("uploads a kit made before kits were kept on the account", async () => {
    await saveBrand(kit);
    await syncSettings();
    expect(server.brand).toEqual(kit);
  });

  it("brings the account's kit to a new device", async () => {
    server.brand = kit;
    await syncSettings();
    expect(await loadBrand()).toEqual(kit);
  });

  it("removes a kit that was removed on another device", async () => {
    await keepBrand(kit);
    await syncSettings();
    server.brand = null;
    await syncSettings();
    expect(await loadBrand()).toBeNull();
    expect(server.brand).toBeNull();
  });

  it("sends a change made offline before taking the account's", async () => {
    server.brand = { ...kit, handle: "@old" };
    offline = true;
    await keepBrand(kit);
    offline = false;
    await syncSettings();
    expect(server.brand).toEqual(kit);
    expect(await loadBrand()).toEqual(kit);
  });

  it("removes it from the account too", async () => {
    await keepBrand(kit);
    await dropBrand();
    await syncSettings();
    expect(server.brand).toBeNull();
  });

  it("syncs the content goal to and from account preferences", async () => {
    storedGoal = "shop";
    await keepPreferencesNow();
    expect(server.preferences).toMatchObject({ contentGoal: "shop" });

    storedGoal = null;
    server.preferences = { contentGoal: "creator" };
    await syncSettings();
    expect(storedGoal).toBe("creator");
  });

  it("ignores invalid content goals from remote preferences", async () => {
    storedGoal = "shop";
    server.preferences = { contentGoal: "unknown" };
    await syncSettings();
    expect(storedGoal).toBe("shop");
  });
});
