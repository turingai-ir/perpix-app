import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import {
  forgetPrompterSettings,
  keepPrompterSettings,
  readPrompterSettings,
} from "./prompter-settings";

describe("prompter settings", () => {
  const kept = new Map<string, string>();
  beforeEach(() => {
    kept.clear();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
      removeItem: (key: string) => void kept.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("keeps the script and how it is read, until it is forgotten", () => {
    const settings = {
      script: "سلام",
      wordsPerMinute: 150,
      textSize: "large",
      followsVoice: false,
    } as const;
    keepPrompterSettings(settings);
    expect(readPrompterSettings()).toEqual(settings);
    forgetPrompterSettings();
    expect(readPrompterSettings().script).toBe("");
  });

  it("takes the defaults for what makes no sense", () => {
    kept.set(
      "studio-v2:prompter",
      JSON.stringify({ script: 4, wordsPerMinute: 9000, textSize: "huge" }),
    );
    expect(readPrompterSettings()).toEqual({
      script: "",
      wordsPerMinute: 120,
      textSize: "medium",
      followsVoice: true,
    });
    kept.set("studio-v2:prompter", "{");
    expect(readPrompterSettings().wordsPerMinute).toBe(120);
  });
});
