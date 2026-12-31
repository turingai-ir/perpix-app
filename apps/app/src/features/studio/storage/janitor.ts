import { forgetPrompterSettings } from "../recorder/prompter-settings";
import { forgetBrand } from "./brand-kit";
import { purgeTakes } from "../recorder/take-store";
import { designKey, parseKey } from "./keys";
import { localStore, type DesignMeta } from "./local-store";
import { listNative } from "./native-media";
import { listAllFiles, removePath } from "./opfs";
import { planSweep, type JobStatus, type SweepInput } from "./sweep-plan";

interface SweepContext {
  /** The designs the server listed, or `null` when the list was partial or failed. */
  serverDesigns: ReadonlySet<string> | null;
  serverListAt: number;
  /**
   * Asks the server about one design; true only when it answered that there is none. The list may come from a
   * cache older than a design just made, and a design's videos exist nowhere but here.
   */
  isGone: (designId: string) => Promise<boolean>;
}

interface SweepReport {
  ran: boolean;
  removed: number;
  failed: number;
  unknownKeys: string[];
}

const LOCK = "storage-janitor";
const EXPORT_LOCK = "export:";
const BATCH = 50;
const PRESSURE_FROM = 0.8;
const PRESSURE_UNTIL = 0.7;
const NOT_RUN: SweepReport = {
  ran: false,
  removed: 0,
  failed: 0,
  unknownKeys: [],
};

const yieldToMain = (): Promise<void> => {
  const scheduler = (
    globalThis as { scheduler?: { yield?: () => Promise<void> } }
  ).scheduler;
  return scheduler?.yield
    ? scheduler.yield()
    : new Promise((resolve) => setTimeout(resolve, 0));
};

async function usage(): Promise<number> {
  try {
    const { usage: used = 0, quota = 0 } = await navigator.storage.estimate();
    return quota > 0 ? used / quota : 0;
  } catch {
    return 0;
  }
}

async function lockedDesigns(): Promise<Set<string>> {
  const { held = [] } = await navigator.locks.query();
  const ids = held
    .map((lock) => lock.name ?? "")
    .filter((name) => name.startsWith(EXPORT_LOCK))
    .map((name) => name.slice(EXPORT_LOCK.length));
  return new Set(ids);
}

async function opfsFiles(): Promise<string[] | null> {
  try {
    return await listAllFiles();
  } catch {
    return null;
  }
}

interface JobRecord {
  status?: JobStatus;
  updatedAt?: number;
}
interface OutputRecord {
  createdAt?: number;
  downloaded?: boolean;
}

async function readRecords(keys: readonly string[]) {
  const jobs: SweepInput["jobs"][number][] = [];
  const outputs: SweepInput["outputs"][number][] = [];
  for (const key of keys) {
    const parsed = parseKey(key);
    if (!parsed) continue;
    const { designId, kind, id } = parsed;
    if (kind === "export-job") {
      const job = await localStore.get<JobRecord>(designId, kind, id);
      if (job?.status) {
        jobs.push({
          designId,
          jobId: id,
          status: job.status,
          updatedAt: job.updatedAt ?? 0,
        });
      }
    }
    if (kind === "export-output") {
      const out = await localStore.get<OutputRecord>(designId, kind, id);
      outputs.push({
        designId,
        jobId: id,
        createdAt: out?.createdAt ?? 0,
        downloaded: out?.downloaded === true,
      });
    }
  }
  return { jobs, outputs };
}

async function gather(context: SweepContext): Promise<SweepInput> {
  const keys = await localStore.allKeys();
  const ids = await localStore.allDesignIds();
  const metas: Record<string, DesignMeta> = {};
  const unsyncedDrafts = new Set<string>();
  for (const id of ids) {
    const meta = await localStore.readMeta(id);
    if (meta) metas[id] = meta;
    if (keys.includes(designKey(id, "draft", "current")))
      unsyncedDrafts.add(id);
  }
  // The app's own files outlive the WebView's storage, so a design may have videos here and no record any more.
  for (const { designId, modifiedAt } of await listNative().catch(() => [])) {
    const known = metas[designId];
    if (known && known.lastOpenedAt >= modifiedAt) continue;
    metas[designId] = {
      designId,
      lastOpenedAt: modifiedAt,
      expireAt: known?.expireAt ?? null,
    };
  }
  return {
    now: Date.now(),
    keys,
    metas,
    ...(await readRecords(keys)),
    unsyncedDrafts,
    serverDesigns: context.serverDesigns,
    serverListAt: context.serverListAt,
    lockedDesigns: await lockedDesigns(),
    opfsFiles: await opfsFiles(),
    underPressure: (await usage()) > PRESSURE_FROM,
  };
}

interface Tally {
  removed: number;
  failed: number;
}

async function removeKey(key: string): Promise<void> {
  const parsed = parseKey(key);
  if (parsed && parsed.kind !== "meta") {
    await localStore.remove(parsed.designId, parsed.kind, parsed.id);
  }
}

async function removeBatches(
  removal: { keys: readonly string[]; opfsFiles: readonly string[] },
  tally: Tally,
): Promise<void> {
  const items = [
    ...removal.keys.map((key) => () => removeKey(key)),
    ...removal.opfsFiles.map((path) => () => removePath(path)),
  ];
  for (let from = 0; from < items.length; from += BATCH) {
    for (const remove of items.slice(from, from + BATCH)) {
      try {
        await remove();
        tally.removed += 1;
      } catch {
        tally.failed += 1;
      }
    }
    await yieldToMain();
  }
}

async function purgeDesigns(
  designs: readonly string[],
  isGone: SweepContext["isGone"],
  tally: Tally,
) {
  for (const id of designs) {
    try {
      if (!(await isGone(id))) continue;
      await localStore.purgeDesign(id);
      tally.removed += 1;
    } catch {
      tally.failed += 1;
    }
    await yieldToMain();
  }
}

async function execute(context: SweepContext): Promise<SweepReport> {
  const plan = planSweep(await gather(context));
  const tally: Tally = { removed: 0, failed: 0 };
  await purgeDesigns(plan.designs, context.isGone, tally);
  await removeBatches(plan, tally);
  for (const step of plan.pressureSteps) {
    if ((await usage()) < PRESSURE_UNTIL) break;
    await removeBatches(step, tally);
  }
  return { ran: true, ...tally, unknownKeys: plan.unknownKeys };
}

/** One sweep of the local data. It never throws, and does nothing when another tab is sweeping. */
export async function runSweep(context: SweepContext): Promise<SweepReport> {
  try {
    if (!navigator.locks) return NOT_RUN;
    const report = await navigator.locks.request(
      LOCK,
      { ifAvailable: true },
      async (lock) => (lock ? execute(context) : NOT_RUN),
    );
    if (import.meta.env.DEV) console.debug("[studio] sweep", report);
    return report;
  } catch {
    return NOT_RUN;
  }
}

export async function purgeDesign(designId: string): Promise<void> {
  try {
    await localStore.purgeDesign(designId);
  } catch {
    // What is left is swept on a later visit.
  }
}

// What the first studio left in the browser's private file system; nothing writes there any more.
const LEGACY_DIRECTORIES = ["studio-exports", "studio-videos"];

async function removeLegacyFiles(): Promise<void> {
  if (!navigator.storage?.getDirectory) return;
  const root = await navigator.storage.getDirectory();
  for (const name of LEGACY_DIRECTORIES) {
    await root.removeEntry(name, { recursive: true }).catch(() => undefined);
  }
}

/** Sign-out: the next person on this device finds nothing of the last one. */
export const purgeStudioData = async (): Promise<void> => {
  forgetPrompterSettings();
  forgetBrand();
  await Promise.all([
    localStore.purgeAll(),
    removeLegacyFiles(),
    purgeTakes(),
  ]).catch(() => undefined);
};
