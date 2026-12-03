import { isGlobalKey, parseKey, type DesignKind } from "./keys";
import type { DesignMeta } from "./local-store";

export type JobStatus =
  | "running"
  | "paused"
  | "failed"
  | "done"
  | "cancelled"
  | "expired";

export interface SweepInput {
  now: number;
  /** All IndexedDB keys. */
  keys: readonly string[];
  metas: Readonly<Record<string, DesignMeta>>;
  /** From the job records: status and last activity. */
  jobs: readonly {
    designId: string;
    jobId: string;
    status: JobStatus;
    updatedAt: number;
  }[];
  /** Finished outputs and when they were made. */
  outputs: readonly {
    designId: string;
    jobId: string;
    createdAt: number;
    downloaded: boolean;
  }[];
  /** Designs whose draft has not reached the server. */
  unsyncedDrafts: ReadonlySet<string>;
  /** The designs the server listed. `null` when the list is partial or failed: absence then proves nothing. */
  serverDesigns: ReadonlySet<string> | null;
  /** When that list was read; a design opened after it is never judged by it. */
  serverListAt: number;
  /** Designs with an export running now, in this tab or another. */
  lockedDesigns: ReadonlySet<string>;
  /** Files in OPFS, `designs/<id>/<kind>/<file>`; `null` when OPFS cannot be read. */
  opfsFiles: readonly string[] | null;
  underPressure: boolean;
}

interface Removal {
  keys: string[];
  opfsFiles: string[];
}

export interface SweepPlan extends Removal {
  designs: string[];
  pressureSteps: Removal[];
  unknownKeys: string[];
}

const OUTPUT_LIFETIME = 24 * 3_600_000;
const JOB_LIFETIME = 7 * 24 * 3_600_000;
const ENDED: readonly string[] = ["done", "cancelled", "expired"];

interface Entry {
  key: string;
  designId: string;
  kind: DesignKind | "meta";
  id: string;
}

interface OpfsFile {
  path: string;
  designId: string;
  kind: string;
  /** The name without its extension: the id of the job that made it. */
  stem: string;
}

const jobOf = (id: string) => id.split("/")[0] ?? id;

function parseFile(path: string): OpfsFile | null {
  const [root, designId, kind, ...rest] = path.split("/");
  const name = rest.join("/");
  if (root !== "designs" || !designId || !kind || !name) return null;
  return { path, designId, kind, stem: name.replace(/\.[^.]*$/, "") };
}

const sorted = (values: Iterable<string>) => [...new Set(values)].sort();

function endedDesigns(input: SweepInput): Set<string> {
  const gone = new Set<string>();
  for (const meta of Object.values(input.metas)) {
    const expired = meta.expireAt !== null && meta.expireAt <= input.now;
    // Absence only counts when the list was whole, and not for a design opened after it was read.
    const absent =
      input.serverDesigns !== null &&
      !input.serverDesigns.has(meta.designId) &&
      meta.lastOpenedAt < input.serverListAt &&
      !input.lockedDesigns.has(meta.designId);
    if (expired || absent) gone.add(meta.designId);
  }
  return gone;
}

function pressureStep(entries: readonly Entry[], kind: DesignKind): Removal {
  const keys = entries.filter((e) => e.kind === kind).map((e) => e.key);
  return { keys: sorted(keys), opfsFiles: [] };
}

function downloadedStep(
  input: SweepInput,
  entries: readonly Entry[],
  files: readonly OpfsFile[],
): Removal {
  const done = new Set(
    input.outputs
      .filter((o) => o.downloaded)
      .map((o) => `${o.designId}/${o.jobId}`),
  );
  const keys = entries
    .filter((e) => e.kind === "export-output")
    .filter((e) => done.has(`${e.designId}/${e.id}`))
    .map((e) => e.key);
  const paths = files
    .filter((f) => f.kind === "export-output")
    .filter((f) => done.has(`${f.designId}/${f.stem}`))
    .map((f) => f.path);
  return { keys: sorted(keys), opfsFiles: sorted(paths) };
}

function oldRevisions(entries: readonly Entry[]): string[] {
  const newest = new Map<string, number>();
  const group = (e: Entry) => `${e.designId}/${e.kind}`;
  const revision = (e: Entry) => Number(e.id.split("/").pop());
  const versioned = entries.filter(
    (e) => e.kind === "thumbnail" || e.kind === "waveform",
  );
  for (const e of versioned) {
    newest.set(
      group(e),
      Math.max(newest.get(group(e)) ?? -Infinity, revision(e)),
    );
  }
  return versioned
    .filter((e) => revision(e) < newest.get(group(e))!)
    .map((e) => e.key);
}

function jobRemovals(input: SweepInput, entries: readonly Entry[]): string[] {
  const status = new Map(
    input.jobs.map((j) => [`${j.designId}/${j.jobId}`, j] as const),
  );
  const removed: string[] = [];
  for (const e of entries) {
    const job = status.get(`${e.designId}/${jobOf(e.id)}`);
    if (!job) continue;
    const inJob = ["export-job", "export-chunk", "snapshot"].includes(e.kind);
    const finishedChunk =
      e.kind === "export-chunk" && ENDED.includes(job.status);
    const abandoned =
      job.status !== "running" && job.updatedAt + JOB_LIFETIME <= input.now;
    if (inJob && (finishedChunk || abandoned)) removed.push(e.key);
  }
  return removed;
}

function brokenRecords(
  input: SweepInput,
  entries: readonly Entry[],
  files: readonly OpfsFile[],
): Removal {
  const jobs = new Set(
    entries
      .filter((e) => e.kind === "export-job")
      .map((e) => `${e.designId}/${e.id}`),
  );
  const outputs = new Set(
    entries
      .filter((e) => e.kind === "export-output")
      .map((e) => `${e.designId}/${e.id}`),
  );
  const present = new Set(
    files
      .filter((f) => f.kind === "export-output")
      .map((f) => `${f.designId}/${f.stem}`),
  );
  const keys = entries
    .filter((e) => e.kind === "export-chunk")
    .filter((e) => !jobs.has(`${e.designId}/${jobOf(e.id)}`))
    .map((e) => e.key);
  if (input.opfsFiles !== null) {
    for (const e of entries) {
      if (e.kind === "export-output" && !present.has(`${e.designId}/${e.id}`)) {
        keys.push(e.key);
      }
    }
  }
  const orphans = files
    .filter(
      (f) =>
        f.kind === "export-output" && !outputs.has(`${f.designId}/${f.stem}`),
    )
    .map((f) => f.path);
  return { keys, opfsFiles: orphans };
}

function staleOutputs(
  input: SweepInput,
  entries: readonly Entry[],
  files: readonly OpfsFile[],
): Removal {
  const old = new Set(
    input.outputs
      .filter((o) => o.createdAt + OUTPUT_LIFETIME <= input.now)
      .map((o) => `${o.designId}/${o.jobId}`),
  );
  return {
    keys: entries
      .filter(
        (e) => e.kind === "export-output" && old.has(`${e.designId}/${e.id}`),
      )
      .map((e) => e.key),
    opfsFiles: files
      .filter(
        (f) => f.kind === "export-output" && old.has(`${f.designId}/${f.stem}`),
      )
      .map((f) => f.path),
  };
}

/** What to delete, from data alone: it reads and writes nothing, so it is the same for the same input. */
export function planSweep(input: SweepInput): SweepPlan {
  const designs = endedDesigns(input);
  const unknownKeys: string[] = [];
  const entries: Entry[] = [];
  for (const key of input.keys) {
    const parsed = parseKey(key);
    if (parsed) entries.push({ key, ...parsed });
    else if (!isGlobalKey(key)) unknownKeys.push(key);
  }
  const kept = (designId: string) =>
    !designs.has(designId) && !input.lockedDesigns.has(designId);
  const live = entries.filter((e) => kept(e.designId));
  const files = (input.opfsFiles ?? [])
    .map(parseFile)
    .filter((f): f is OpfsFile => f !== null && kept(f.designId));

  const stale = staleOutputs(input, live, files);
  const broken = brokenRecords(input, live, files);
  const keys = sorted([
    ...stale.keys,
    ...broken.keys,
    ...jobRemovals(input, live),
    ...oldRevisions(live),
  ]);
  const opfsFiles = sorted([...stale.opfsFiles, ...broken.opfsFiles]);

  const planned = new Set([...keys, ...opfsFiles]);
  const left = (removal: Removal): Removal => ({
    keys: removal.keys.filter((k) => !planned.has(k)),
    opfsFiles: removal.opfsFiles.filter((p) => !planned.has(p)),
  });
  const pressureSteps = input.underPressure
    ? [
        pressureStep(live, "proxy"),
        pressureStep(live, "thumbnail"),
        pressureStep(live, "waveform"),
        downloadedStep(input, live, files),
      ].map(left)
    : [];

  return {
    keys,
    opfsFiles,
    designs: sorted(designs),
    pressureSteps,
    unknownKeys: sorted(unknownKeys),
  };
}
