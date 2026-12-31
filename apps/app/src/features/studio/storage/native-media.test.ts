import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

const plugin = vi.hoisted(() => ({
  list: vi.fn(),
  remove: vi.fn(),
  removeAll: vi.fn(),
}));
vi.mock("@capacitor/core", () => ({ registerPlugin: () => plugin }));

import { findNative, purgeNative, writeNative } from "./native-media";

const DESIGN = "aaaaaaaa-4f50-4162-8394-a5b6c7d8e9f0";

/** The app's side of the bridge: answers each message in turn. */
function bridge(answer: (message: string | ArrayBuffer) => string) {
  const sent: Array<string | number> = [];
  const port = {
    onmessage: null as ((event: { data: string }) => void) | null,
    postMessage: (message: string | ArrayBuffer) => {
      sent.push(typeof message === "string" ? message : message.byteLength);
      setTimeout(() => port.onmessage?.({ data: answer(message) }), 0);
    },
  };
  return { port, sent };
}

const inApp = (port?: unknown) =>
  vi.stubGlobal("window", {
    Capacitor: {
      isNativePlatform: () => true,
      isPluginAvailable: () => true,
    },
    location: { origin: "https://app.test" },
    perpixMedia: port,
  });

beforeEach(() => {
  plugin.list.mockResolvedValue({ files: [] });
  plugin.remove.mockResolvedValue(undefined);
  plugin.removeAll.mockResolvedValue(undefined);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("native media", () => {
  it("is not there in a browser, and never calls the plugin", async () => {
    vi.stubGlobal("window", { location: { origin: "https://web.test" } });
    expect(await writeNative(DESIGN, "m", new Blob(["1"]))).toBe(false);
    expect(await findNative(DESIGN, "m")).toBeNull();
    await purgeNative();
    expect(plugin.list).not.toHaveBeenCalled();
    expect(plugin.removeAll).not.toHaveBeenCalled();
  });

  it("is not there in an app whose WebView cannot take bytes", async () => {
    inApp();
    expect(await writeNative(DESIGN, "m", new Blob(["1"]))).toBe(false);
  });

  it("sends a file in pieces between open and close", async () => {
    const { port, sent } = bridge(() => "ok");
    inApp(port);
    const size = 4 * 1024 * 1024 + 3;
    await writeNative(DESIGN, "m", new Blob([new Uint8Array(size)]));
    expect(sent).toEqual([
      `open:${size}:${DESIGN}/m`,
      4 * 1024 * 1024,
      3,
      "close",
    ]);
  });

  it("writes one file at a time, and goes on after one that failed", async () => {
    let fail = true;
    const { port, sent } = bridge((message) => {
      if (typeof message === "string" || !fail) return "ok";
      fail = false;
      return "error:disk";
    });
    inApp(port);
    const first = writeNative(DESIGN, "a", new Blob(["1"]));
    const second = writeNative(DESIGN, "b", new Blob(["22"]));
    await expect(first).rejects.toThrow("disk");
    await second;
    expect(sent).toEqual([
      `open:1:${DESIGN}/a`,
      1,
      `open:2:${DESIGN}/b`,
      2,
      "close",
    ]);
  });

  it("says when the phone has no room", async () => {
    const { port } = bridge(() => "error:full");
    inApp(port);
    await expect(
      writeNative(DESIGN, "m", new Blob(["1"])),
    ).rejects.toMatchObject({ name: "QuotaExceededError" });
  });

  it("finds a file by its design and id", async () => {
    inApp();
    plugin.list.mockResolvedValue({
      files: [{ designId: DESIGN, mediaId: "m", size: 9, modifiedAt: 1 }],
    });
    expect(await findNative(DESIGN, "m")).toEqual({
      url: `https://app.test/_perpix_media_/${DESIGN}/m`,
      size: 9,
    });
    expect(await findNative(DESIGN, "other")).toBeNull();
  });
});
