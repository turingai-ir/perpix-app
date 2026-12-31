import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import type { DesignObject } from "../objects/registry";

vi.mock("@perpix/caption-renderer", () => ({
  maskToImage: () => "matte-image",
}));

const marked = vi.hoisted(() => ({ count: 0, canvas: undefined as unknown }));
vi.mock("../objects/video/video-display", () => ({
  markVideoFrame: () => {
    marked.count += 1;
  },
  peekDisplayCanvas: () => marked.canvas,
}));

class FakeWorker {
  static all: FakeWorker[] = [];
  onmessage: ((event: MessageEvent) => void) | null = null;
  requests: { token: number }[] = [];
  terminated = false;
  constructor() {
    FakeWorker.all.push(this);
  }
  postMessage(request: { token: number }) {
    this.requests.push(request);
  }
  terminate() {
    this.terminated = true;
  }
  reply(token: number, data: object) {
    this.onmessage?.({ data: { token, ...data } } as MessageEvent);
  }
}

const behind = (videoId: string) =>
  [{ id: "t", kind: "text", behind: { videoId } }] as unknown as DesignObject[];

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const canvas = () => ({}) as HTMLCanvasElement;

const load = async () => {
  vi.resetModules();
  const host = await import("./matte-host");
  const { videoMatte } = await import("../objects/video/video-mattes");
  return { ...host, videoMatte };
};

beforeEach(() => {
  FakeWorker.all = [];
  marked.count = 0;
  marked.canvas = undefined;
  vi.stubGlobal("Worker", FakeWorker);
  vi.stubGlobal("createImageBitmap", async () => ({}));
});

afterEach(() => vi.unstubAllGlobals());

vi.mock("../model/behind-subject", () => ({
  BEHIND_SUBJECT_ENABLED: true,
  behindOf: (object: { behind?: { videoId: string } }) => object.behind,
}));

describe("the matte host", () => {
  it(
    "analyses nothing, and starts no worker, for a video no object stands behind",
    { timeout: 30_000 },
    async () => {
      const host = await load();
      host.setMatteTargets([]);

      host.onVideoFrame("v", canvas());
      await flush();

      expect(FakeWorker.all).toHaveLength(0);
    },
  );

  it("makes a matte for a picture of a video something stands behind", async () => {
    const host = await load();
    host.setMatteTargets(behind("v"));

    host.onVideoFrame("v", canvas());
    await flush();
    const worker = FakeWorker.all[0];
    worker.reply(worker.requests[0].token, {
      mask: { data: new Uint8Array(4), width: 2, height: 2 },
    });
    await flush();

    expect(host.videoMatte("v")).toBe("matte-image");
    expect(marked.count).toBe(1);
  });

  it("works on one picture at a time and then on the newest one that came meanwhile", async () => {
    const host = await load();
    host.setMatteTargets(behind("v"));

    host.onVideoFrame("v", canvas());
    await flush();
    host.onVideoFrame("v", canvas());
    host.onVideoFrame("v", canvas());
    await flush();
    const worker = FakeWorker.all[0];
    expect(worker.requests).toHaveLength(1);

    worker.reply(worker.requests[0].token, {
      mask: { data: new Uint8Array(4), width: 2, height: 2 },
    });
    await flush();

    expect(worker.requests).toHaveLength(2);
  });

  it("leaves the object in front when the analysis fails", async () => {
    const host = await load();
    host.setMatteTargets(behind("v"));

    host.onVideoFrame("v", canvas());
    await flush();
    const worker = FakeWorker.all[0];
    worker.reply(worker.requests[0].token, { error: "no model" });
    await flush();

    expect(host.videoMatte("v")).toBeUndefined();
  });

  it("stops the worker and drops the matte when nothing stands behind any more", async () => {
    const host = await load();
    host.setMatteTargets(behind("v"));
    host.onVideoFrame("v", canvas());
    await flush();
    const worker = FakeWorker.all[0];
    worker.reply(worker.requests[0].token, {
      mask: { data: new Uint8Array(4), width: 2, height: 2 },
    });
    await flush();

    host.setMatteTargets([]);

    expect(worker.terminated).toBe(true);
    expect(host.videoMatte("v")).toBeUndefined();
  });

  it("analyses a paused video's picture as soon as something is put behind it", async () => {
    const host = await load();
    marked.canvas = canvas();

    host.setMatteTargets(behind("v"));
    await flush();

    expect(FakeWorker.all[0]?.requests).toHaveLength(1);
  });
});
