import { BufferTarget, StreamTarget, type Target } from "mediabunny";

/** Where finished exports wait to be downloaded, outside `designs/` so the storage janitor does not see them. */
export const EXPORT_FOLDER = "export-tmp";
/** An export older than this was downloaded long ago. */
const STALE = 10 * 60_000;

interface SyncAccessHandle {
  write: (buffer: Uint8Array, options: { at: number }) => number;
  flush: () => void;
  close: () => void;
}
type SyncFileHandle = FileSystemFileHandle & {
  createSyncAccessHandle: () => Promise<SyncAccessHandle>;
};

export interface ExportTarget {
  target: Target;
  /** Whether the file is written to OPFS as it is made (and so can be put at the front of an MP4 only at the end). */
  streamed: boolean;
  /** Ends the writing; the name of the file in OPFS, or the bytes when they were kept in memory. */
  finish: () => Promise<{ file: string } | { buffer: ArrayBuffer }>;
  abort: () => Promise<void>;
}

async function removeStale(folder: FileSystemDirectoryHandle) {
  const now = Date.now();
  for await (const [name, handle] of folder.entries()) {
    if (handle.kind !== "file") continue;
    const file = await (handle as FileSystemFileHandle).getFile();
    if (now - file.lastModified > STALE) {
      await folder.removeEntry(name).catch(() => {});
    }
  }
}

/**
 * The file an export is written to. A long video does not fit in a phone's memory, so it is written to OPFS a
 * piece at a time through a sync access handle; where that cannot be done (a private window) it is kept in
 * memory, as before.
 */
export async function createExportTarget(): Promise<ExportTarget> {
  try {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle(EXPORT_FOLDER, {
      create: true,
    });
    await removeStale(folder).catch(() => {});
    const name = crypto.randomUUID();
    const handle = (await folder.getFileHandle(name, {
      create: true,
    })) as SyncFileHandle;
    const access = await handle.createSyncAccessHandle();
    let open = true;
    const close = () => {
      if (!open) return;
      open = false;
      access.flush();
      access.close();
    };
    const writable = new WritableStream<{ data: Uint8Array; position: number }>(
      {
        write: ({ data, position }) => {
          access.write(data, { at: position });
        },
      },
    );
    return {
      target: new StreamTarget(writable),
      streamed: true,
      finish: async () => {
        close();
        return { file: name };
      },
      abort: async () => {
        close();
        await folder.removeEntry(name).catch(() => {});
      },
    };
  } catch {
    const target = new BufferTarget();
    return {
      target,
      streamed: false,
      finish: async () => {
        if (!target.buffer) throw new Error("The export has no bytes");
        return { buffer: target.buffer };
      },
      abort: async () => {},
    };
  }
}
