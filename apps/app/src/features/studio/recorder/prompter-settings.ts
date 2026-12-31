import { FASTEST, SLOWEST, TEXT_SIZES, type TextSize } from "./prompter";

const KEY = "studio-v2:prompter";

export const COUNTDOWNS = [0, 3, 5, 10] as const;
export type Countdown = (typeof COUNTDOWNS)[number];

export interface PrompterSettings {
  script: string;
  wordsPerMinute: number;
  textSize: TextSize;
  /** The text waits while the user is not speaking. */
  followsVoice: boolean;
  /** A front camera video is saved as the preview showed it, left and right as in a mirror. */
  mirrorSelfie: boolean;
  /** Seconds counted down before a part is recorded. */
  countdown: Countdown;
  /** Lines over the preview that help with framing; never in the video. */
  guides: boolean;
  /** A bright frame that lights the face for the front camera. */
  screenLight: boolean;
  /** The microphone asked for; null is the one the phone picks. */
  micId: string | null;
}

const DEFAULTS: PrompterSettings = {
  script: "",
  wordsPerMinute: 120,
  textSize: "medium",
  followsVoice: true,
  mirrorSelfie: true,
  countdown: 3,
  guides: false,
  screenLight: false,
  micId: null,
};

const flag = (value: unknown, fallback: boolean): boolean =>
  typeof value === "boolean" ? value : fallback;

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
      followsVoice: flag(followsVoice, DEFAULTS.followsVoice),
      mirrorSelfie: flag(kept.mirrorSelfie, DEFAULTS.mirrorSelfie),
      countdown:
        COUNTDOWNS.find((value) => value === kept.countdown) ??
        DEFAULTS.countdown,
      guides: flag(kept.guides, DEFAULTS.guides),
      screenLight: flag(kept.screenLight, DEFAULTS.screenLight),
      micId: typeof kept.micId === "string" ? kept.micId : DEFAULTS.micId,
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
