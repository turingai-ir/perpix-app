import { EXPORT_FOLDER } from "./export-target";

/** What an export has finished so far, kept next to its pieces so that an export cut short can go on. */
export interface JobManifest {
  /** How many pieces of picture are finished, in order. */
  parts: number;
  /** Whether the sound is finished. */
  audio: boolean;
  /** The codecs the pieces were made with: pieces made with others cannot be joined to them. */
  codec: string;
  audioCodec: string | null;
}

export interface ExportJob {
  manifest: JobManifest;
  /** Whether this job had finished pieces from an earlier run. */
  resumed: boolean;
  read: (name: string) => Promise<Blob | null>;
  write: (name: string, bytes: Uint8Array) => Promise<void>;
  /** Writes what is finished so far, after each piece, so the next run starts from it. */
  save: () => Promise<void>;
  /** Removes everything of the job: it is done, or the user gave it up. */
  discard: () => Promise<void>;
}

const MANIFEST = "manifest.json";
const JOB_PREFIX = "job-";

interface SyncAccessHandle {
  truncate: (size: number) => void;
  write: (buffer: Uint8Array, options: { at: number }) => number;
  flush: () => void;
  close: () => void;
}
type SyncFileHandle = FileSystemFileHandle & {
  createSyncAccessHandle: () => Promise<SyncAccessHandle>;
};

/** A key that is the same for the same design, size, frame rate and videos, and for nothing else. */
export async function jobKey(parts: unknown): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(parts));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)]
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

const emptyManifest = (codec: string, audioCodec: string | null) => ({
  parts: 0,
  audio: false,
  codec,
  audioCodec,
});

/** Pieces kept in memory, where OPFS cannot be used (a private window): such an export cannot go on after a stop. */
function memoryJob(codec: string, audioCodec: string | null): ExportJob {
  const files = new Map<string, Blob>();
  return {
    manifest: emptyManifest(codec, audioCodec),
    resumed: false,
    read: async (name) => files.get(name) ?? null,
    write: async (name, bytes) => {
      files.set(name, new Blob([bytes.slice()]));
    },
    save: async () => {},
    discard: async () => {
      files.clear();
    },
  };
}

/**
 * The job of exporting what `key` stands for. Its pieces are kept in OPFS: if the tab is closed or the browser
 * ends the page, the next export of the same design takes up from the last finished piece. Jobs of other designs
 * (or of this one before it was changed) are removed, so that only one job's pieces are ever kept.
 */
export async function openJob(
  key: string,
  codec: string,
  audioCodec: string | null,
): Promise<ExportJob> {
  try {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle(EXPORT_FOLDER, {
      create: true,
    });
    const name = `${JOB_PREFIX}${key}`;
    for await (const [entry, handle] of folder.entries()) {
      if (handle.kind === "directory" && entry.startsWith(JOB_PREFIX)) {
        if (entry !== name) {
          await folder.removeEntry(entry, { recursive: true }).catch(() => {});
        }
      }
    }
    const dir = await folder.getDirectoryHandle(name, { create: true });

    const read = async (file: string) => {
      try {
        return await (await dir.getFileHandle(file)).getFile();
      } catch {
        return null;
      }
    };
    const write = async (file: string, bytes: Uint8Array) => {
      const handle = (await dir.getFileHandle(file, {
        create: true,
      })) as SyncFileHandle;
      const access = await handle.createSyncAccessHandle();
      try {
        access.truncate(0);
        access.write(bytes, { at: 0 });
        access.flush();
      } finally {
        access.close();
      }
    };

    let manifest = emptyManifest(codec, audioCodec);
    let resumed = false;
    const stored = await read(MANIFEST);
    if (stored) {
      try {
        const saved = JSON.parse(await stored.text()) as JobManifest;
        // Pieces made with other codecs, or a piece that is gone, cannot be built on.
        let intact = saved.codec === codec && saved.audioCodec === audioCodec;
        for (let part = 0; intact && part < saved.parts; part++) {
          intact = (await read(`v-${part}`)) !== null;
        }
        if (intact && saved.audio && !(await read("audio"))) intact = false;
        if (intact) {
          manifest = saved;
          resumed = saved.parts > 0 || saved.audio;
        }
      } catch {
        // A manifest that cannot be read is no manifest: the job starts again.
      }
    }

    return {
      manifest,
      resumed,
      read,
      write,
      save: () =>
        write(MANIFEST, new TextEncoder().encode(JSON.stringify(manifest))),
      discard: async () => {
        await folder.removeEntry(name, { recursive: true }).catch(() => {});
      },
    };
  } catch {
    return memoryJob(codec, audioCodec);
  }
}
