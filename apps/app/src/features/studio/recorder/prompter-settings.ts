import { FASTEST, SLOWEST, TEXT_SIZES, type TextSize } from "./prompter";

const KEY = "studio-v2:prompter";

export interface PrompterSettings {
  script: string;
  wordsPerMinute: number;
  textSize: TextSize;
  /** The text waits while the user is not speaking. */
  followsVoice: boolean;
}

const DEFAULTS: PrompterSettings = {
  script: "",
  wordsPerMinute: 120,
  textSize: "medium",
  followsVoice: true,
};

/** The last script and how it was read; what is missing or makes no sense is taken from the defaults. */
export function readPrompterSettings(): PrompterSettings {
  try {
    const kept = JSON.parse(
      localStorage.getItem(KEY) ?? "null",
    ) as Partial<PrompterSettings> | null;
    if (!kept) return DEFAULTS;
    const { script, wordsPerMinute, textSize, followsVoice } = kept;
    return {
      script: typeof script === "string" ? script : DEFAULTS.script,
      wordsPerMinute:
        typeof wordsPerMinute === "number" &&
        wordsPerMinute >= SLOWEST &&
        wordsPerMinute <= FASTEST
          ? wordsPerMinute
          : DEFAULTS.wordsPerMinute,
      textSize:
        TEXT_SIZES.find((size) => size === textSize) ?? DEFAULTS.textSize,
      followsVoice:
        typeof followsVoice === "boolean"
          ? followsVoice
          : DEFAULTS.followsVoice,
    };
  } catch {
    return DEFAULTS;
  }
}

export function keepPrompterSettings(settings: PrompterSettings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Without storage it is remembered until the page is closed.
  }
}

/** A script is the user's own words: the next person on this device must not find it. */
export function forgetPrompterSettings(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was kept either.
  }
}
