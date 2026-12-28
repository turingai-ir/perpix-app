import { isContentGoal } from "../model/content-goal";
import { isExportQuality } from "../model/export-quality";
import {
  keepPrompterSettings,
  readPrompterSettings,
} from "../recorder/prompter-settings";
import {
  loadBrand,
  parseBrand,
  removeBrand,
  saveBrand,
  type BrandKit,
} from "../storage/brand-kit";
import { localStore } from "../storage/local-store";
import {
  rememberContentGoal,
  storedContentGoal,
} from "./content-goal-pref";
import {
  rememberExportQuality,
  storedExportQuality,
} from "./export-quality-pref";
import { fetchSettings, patchSettings } from "./settings-api";

/**
 * The account holds the studio's settings; this device keeps a copy, so the studio works offline. A change is
 * marked `pending` until the account has it, and a pending change wins over what the account says.
 */
type State = "pending" | "synced";
type Section = "brand-sync" | "prefs-sync";

const readState = (section: Section) =>
  localStore.getGlobal<State>(section).catch(() => undefined);
const writeState = (section: Section, state: State) =>
  localStore.putGlobal(section, state).catch(() => undefined);

/** One after another, so an older change never lands on the account after a newer one. */
let queue: Promise<unknown> = Promise.resolve();

/** Sends a section to the account. It never fails: what was not taken stays pending for the next time. */
function push(
  section: Section,
  changes: () => Promise<Parameters<typeof patchSettings>[0]>,
): Promise<unknown> {
  queue = queue.then(async () => {
    try {
      await patchSettings(await changes());
      await writeState(section, "synced");
    } catch {
      // Offline, or a plan without the studio.
    }
  });
  return queue;
}

const pushBrand = () =>
  push("brand-sync", async () => ({ brand: await loadBrand() }));

const localPreferences = () => {
  // The microphone is this device's own.
  const { micId: _micId, ...prompter } = readPrompterSettings();
  const contentGoal = storedContentGoal();
  return {
    exportQuality: storedExportQuality(),
    prompter,
    ...(contentGoal ? { contentGoal } : {}),
  };
};

const pushPreferences = () =>
  push("prefs-sync", async () => ({ preferences: localPreferences() }));

/** False when the device would not keep the kit. It goes to the account either way. */
export async function keepBrand(kit: BrandKit): Promise<boolean> {
  const kept = await saveBrand(kit);
  await writeState("brand-sync", "pending");
  void pushBrand();
  return kept;
}

export async function dropBrand(): Promise<void> {
  await removeBrand();
  await writeState("brand-sync", "pending");
  void pushBrand();
}

/** Typing a script changes the preferences at every letter: they are sent once it pauses. */
const PUSH_DELAY_MS = 1500;
let timer: ReturnType<typeof setTimeout> | undefined;

export function keepPreferences(): void {
  void writeState("prefs-sync", "pending");
  clearTimeout(timer);
  timer = setTimeout(() => void pushPreferences(), PUSH_DELAY_MS);
}

/** Sends preferences immediately (for explicit settings toggles like content goal). */
export async function keepPreferencesNow(): Promise<void> {
  clearTimeout(timer);
  await writeState("prefs-sync", "pending");
  await pushPreferences();
}

async function takeBrand(remote: unknown): Promise<void> {
  const state = await readState("brand-sync");
  // Changed here while the account was being asked.
  if (state === "pending") return;
  const kit = parseBrand(remote);
  if (kit) {
    await saveBrand(kit);
    await writeState("brand-sync", "synced");
  } else if (remote === null && state === "synced") {
    await removeBrand();
  } else if (remote === null && (await loadBrand())) {
    // Made before kits were kept on the account.
    await pushBrand();
  }
}

async function takePreferences(remote: Record<string, unknown>) {
  if ((await readState("prefs-sync")) === "pending") return;
  const { exportQuality, prompter, contentGoal } = remote;
  if (isExportQuality(exportQuality)) rememberExportQuality(exportQuality);
  if (isContentGoal(contentGoal)) rememberContentGoal(contentGoal);
  if (typeof prompter === "object" && prompter !== null) {
    const local = readPrompterSettings();
    // What makes no sense is dropped when the settings are next read.
    keepPrompterSettings({ ...local, ...prompter, micId: local.micId });
  }
}

/** Sends what is waiting and takes the rest from the account. Never fails; offline leaves the copy as it is. */
export async function syncSettings(): Promise<void> {
  if ((await readState("brand-sync")) === "pending") await pushBrand();
  if ((await readState("prefs-sync")) === "pending") await pushPreferences();
  try {
    const remote = await fetchSettings();
    await takeBrand(remote.brand);
    await takePreferences(remote.preferences);
  } catch {
    // The copy on this device is used.
  }
}
