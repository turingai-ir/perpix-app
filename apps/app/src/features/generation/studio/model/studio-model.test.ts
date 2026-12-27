import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import {
  getCameraMoveText,
  supportsCameraMove,
  withCameraMove,
} from "./camera-moves";
import { createSwitchIntent, getSwitchParams } from "./media-switch";
import { getOutputFiles, getReferenceImages } from "./message-media";
import { supportsIntent } from "./intent-support";
import { claimResultNudge, isNudgeResting, restNudge } from "./nudge-budget";
import {
  clearPendingGeneration,
  readPendingGeneration,
  savePendingGeneration,
} from "./pending-generation";
import { findPlaceholder } from "./templates";

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryStorage());
  vi.stubGlobal("sessionStorage", memoryStorage());
  vi.useRealTimers();
});

describe("camera moves", () => {
  it("adds the move once, replacing an older one", () => {
    const first = withCameraMove("یک گربه", "in");
    expect(first).toBe(`یک گربه\n${getCameraMoveText("in")}`);
    expect(withCameraMove(first, "out")).toBe(
      `یک گربه\n${getCameraMoveText("out")}`,
    );
    expect(withCameraMove("یک گربه", undefined)).toBe("یک گربه");
  });
  it("stays out of modes that take their movement from a file", () => {
    expect(supportsCameraMove("text_to_video")).toBe(true);
    expect(supportsCameraMove("motion_control")).toBe(false);
  });
});

describe("photo and video switch", () => {
  it("takes the prompt and each picture once", () => {
    const params = getSwitchParams({
      prompt: "  متن  ",
      frame_images: ["a"],
      reference_images: ["a", "b", 3],
    });
    expect(params.getAll("image")).toEqual(["a", "b"]);
    expect(params.get("prompt")).toBe("متن");
  });
  it("turns one picture into a first frame and several into references", () => {
    const intent = (query: string) =>
      createSwitchIntent("VIDEO", new URLSearchParams(query))?.config;
    expect(intent("image=a")).toEqual({
      mode: "image_to_video",
      frame_images: ["a"],
    });
    expect(intent("image=a&image=b")).toEqual({
      mode: "reference_to_video",
      reference_images: ["a", "b"],
    });
    expect(intent("prompt=x")).toBeUndefined();
  });
});

describe("a request that waits for a top-up", () => {
  const request = { config: { prompt: "متن" }, modelUuid: "m" };

  it("comes back only to its own studio and conversation", () => {
    savePendingGeneration("IMAGE", request, "/generation/image/1");
    expect(readPendingGeneration("IMAGE", "/generation/image/1")).toMatchObject(
      request,
    );
    expect(readPendingGeneration("IMAGE", "/generation/image")).toBeUndefined();
    expect(
      readPendingGeneration("VIDEO", "/generation/image/1"),
    ).toBeUndefined();
  });
  it("expires after an hour and is forgotten on sign-out", () => {
    vi.useFakeTimers();
    savePendingGeneration("IMAGE", request, "/p");
    vi.advanceTimersByTime(61 * 60 * 1000);
    expect(readPendingGeneration("IMAGE", "/p")).toBeUndefined();
    savePendingGeneration("VIDEO", request, "/p");
    clearPendingGeneration();
    expect(readPendingGeneration("VIDEO", "/p")).toBeUndefined();
  });
  it("ignores broken storage", () => {
    sessionStorage.setItem("pending-generation:IMAGE", "{broken");
    expect(readPendingGeneration("IMAGE", "/p")).toBeUndefined();
  });
});

describe("plan suggestion", () => {
  it("is offered once per session", () => {
    expect(claimResultNudge()).toBe(true);
    expect(claimResultNudge()).toBe(false);
  });
  it("rests for a week once closed", () => {
    const now = Date.now();
    restNudge(now);
    expect(claimResultNudge()).toBe(false);
    expect(isNudgeResting(now + 6 * 86_400_000)).toBe(true);
    expect(isNudgeResting(now + 8 * 86_400_000)).toBe(false);
  });
});

describe("message files and placeholders", () => {
  it("reads the outputs of the right media", () => {
    const message = {
      ai_model_config: { images_generated: ["a", ""], videos_generated: ["v"] },
    };
    expect(getOutputFiles("IMAGE", message)).toEqual(["a"]);
    expect(getOutputFiles("VIDEO", message)).toEqual(["v"]);
    expect(
      getReferenceImages({ frame_images: ["a"], reference_images: ["a", "b"] }),
    ).toEqual(["a", "b"]);
  });
  it("finds the blank the user fills in", () => {
    expect(findPlaceholder("عکس [محصول] روی میز")).toEqual({
      start: 4,
      end: 11,
    });
    expect(findPlaceholder("بدون جای خالی")).toBeUndefined();
  });
});

describe("continuing a video", () => {
  const seedance = JSON.parse(
    readFileSync(
      new URL(
        "../../../../../__tests__/fixtures/seedance-video-config.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const intent = (mode: string) => ({
    id: "1",
    config: {},
    requiredModes: [mode],
    sourceVideoId: "file-1",
  });

  it("knows the video field from the registry's own UI schema", () => {
    expect(supportsIntent(seedance, intent("video_extend"))).toBe(true);
    expect(supportsIntent(seedance, intent("video_edit"))).toBe(true);
    expect(supportsIntent(seedance, intent("unknown"))).toBe(false);
  });
});
