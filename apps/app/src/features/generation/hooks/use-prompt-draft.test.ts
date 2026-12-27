import {
  afterEach,
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from "vite-plus/test";
import {
  clearPromptDraft,
  readPromptDraft,
  writePromptDraft,
} from "./use-prompt-draft";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const createMemoryStorage = (): Storage => {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => {
      store.clear();
    },
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
};

describe("prompt draft storage helpers", () => {
  let storage: Storage;

  beforeEach(() => {
    storage = createMemoryStorage();
    vi.stubGlobal("window", { localStorage: storage });
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-26T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  test("saves, reads, and clears drafts per mode", () => {
    writePromptDraft("IMAGE", "minimal product shot");
    writePromptDraft("VIDEO", "slow cinematic pan");

    expect(storage.getItem("perpix:generation-draft:image")).toBe(
      JSON.stringify({ prompt: "minimal product shot", updatedAt: Date.now() }),
    );
    expect(storage.getItem("perpix:generation-draft:video")).toBe(
      JSON.stringify({ prompt: "slow cinematic pan", updatedAt: Date.now() }),
    );
    expect(readPromptDraft("IMAGE")).toBe("minimal product shot");
    expect(readPromptDraft("VIDEO")).toBe("slow cinematic pan");

    clearPromptDraft("IMAGE");
    expect(readPromptDraft("IMAGE")).toBe("");
    expect(readPromptDraft("VIDEO")).toBe("slow cinematic pan");
  });

  test("clears drafts when saving empty or whitespace-only values", () => {
    writePromptDraft("IMAGE", "draft text");
    writePromptDraft("IMAGE", "   \n\t  ");

    expect(storage.getItem("perpix:generation-draft:image")).toBeNull();
    expect(readPromptDraft("IMAGE")).toBe("");

    storage.setItem(
      "perpix:generation-draft:video",
      JSON.stringify({ prompt: "   ", updatedAt: Date.now() }),
    );
    expect(readPromptDraft("VIDEO")).toBe("");
    expect(storage.getItem("perpix:generation-draft:video")).toBeNull();
  });

  test("evicts drafts older than 7 days and keeps fresh drafts", () => {
    writePromptDraft("IMAGE", "studio portrait");

    vi.advanceTimersByTime(SEVEN_DAYS_MS);
    expect(readPromptDraft("IMAGE")).toBe("studio portrait");

    vi.advanceTimersByTime(1);
    expect(readPromptDraft("IMAGE")).toBe("");
    expect(storage.getItem("perpix:generation-draft:image")).toBeNull();
  });

  test("resiliently drops corrupted JSON and invalid record shapes", () => {
    storage.setItem("perpix:generation-draft:image", "{not-valid-json");
    expect(readPromptDraft("IMAGE")).toBe("");
    expect(storage.getItem("perpix:generation-draft:image")).toBeNull();

    storage.setItem(
      "perpix:generation-draft:video",
      JSON.stringify({ prompt: 123, updatedAt: Date.now() }),
    );
    expect(readPromptDraft("VIDEO")).toBe("");
    expect(storage.getItem("perpix:generation-draft:video")).toBeNull();
  });

  test("handles missing window or localStorage without throwing", () => {
    vi.stubGlobal("window", undefined);

    expect(() => writePromptDraft("IMAGE", "offline prompt")).not.toThrow();
    expect(readPromptDraft("IMAGE")).toBe("");
    expect(() => clearPromptDraft("IMAGE")).not.toThrow();

    vi.stubGlobal("window", {});
    expect(() => writePromptDraft("VIDEO", "offline video")).not.toThrow();
    expect(readPromptDraft("VIDEO")).toBe("");
    expect(() => clearPromptDraft("VIDEO")).not.toThrow();
  });

  test("handles throwing localStorage access and quota errors safely", () => {
    const throwingStorage: Storage = {
      length: 0,
      clear: () => {
        throw new Error("denied");
      },
      getItem: () => {
        throw new Error("denied");
      },
      key: () => null,
      removeItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota exceeded");
      },
    };
    vi.stubGlobal("window", { localStorage: throwingStorage });

    expect(() => writePromptDraft("IMAGE", "prompt")).not.toThrow();
    expect(readPromptDraft("IMAGE")).toBe("");
    expect(() => clearPromptDraft("IMAGE")).not.toThrow();

    const blockedWindow = {};
    Object.defineProperty(blockedWindow, "localStorage", {
      get: () => {
        throw new Error("SecurityError");
      },
    });
    vi.stubGlobal("window", blockedWindow);

    expect(() => writePromptDraft("VIDEO", "prompt")).not.toThrow();
    expect(readPromptDraft("VIDEO")).toBe("");
    expect(() => clearPromptDraft("VIDEO")).not.toThrow();
  });
});
