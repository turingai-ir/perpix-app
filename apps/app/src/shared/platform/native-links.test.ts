import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const app = vi.hoisted(() => ({
  opened: undefined as ((event: { url: string }) => void) | undefined,
  launch: undefined as { url: string } | undefined,
}));
vi.mock("@capacitor/app", () => ({
  App: {
    addListener: async (_: string, listener: typeof app.opened) => {
      app.opened = listener;
    },
    getLaunchUrl: async () => app.launch,
  },
}));

import { listenToAppLinks, pathFromAppLink } from "./native-links";

const ORIGIN = "https://app.perpixai.ir";
const PATH = "/payment/verify/6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
const handlers = { openAtStart: vi.fn(), openWhileRunning: vi.fn() };

beforeEach(() => {
  vi.clearAllMocks();
  app.launch = undefined;
  const stored = new Map<string, string>();
  vi.stubGlobal("window", { location: { origin: ORIGIN } });
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
});

describe("links into the app", () => {
  it("opens only a payment result of this app", () => {
    expect(pathFromAppLink(`${ORIGIN}${PATH}?a=1`, ORIGIN)).toBe(PATH);
    expect(pathFromAppLink(`https://evil.ir${PATH}`, ORIGIN)).toBeNull();
    expect(pathFromAppLink(`${ORIGIN}/profile`, ORIGIN)).toBeNull();
    expect(pathFromAppLink(`${ORIGIN}${PATH}/../../x`, ORIGIN)).toBeNull();
    expect(pathFromAppLink("javascript:alert(1)", ORIGIN)).toBeNull();
  });

  it("follows the bank's return while the app is running", async () => {
    await listenToAppLinks(handlers);
    app.opened?.({ url: `${ORIGIN}${PATH}` });
    expect(handlers.openWhileRunning).toHaveBeenCalledWith(PATH);
    expect(handlers.openAtStart).not.toHaveBeenCalled();
  });

  it("follows the link that started the app once, not again after a reload", async () => {
    app.launch = { url: `${ORIGIN}${PATH}` };
    await listenToAppLinks(handlers);
    await listenToAppLinks(handlers);
    expect(handlers.openAtStart).toHaveBeenCalledOnce();
    expect(handlers.openWhileRunning).not.toHaveBeenCalled();
  });
});
