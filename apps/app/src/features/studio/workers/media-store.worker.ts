import { expose } from "comlink";

import type { MediaStoreApi } from "./media-store-api";

/** The part of a sync access handle used here; the app's TypeScript libs are the page's, not a worker's. */
interface SyncAccessHandle {
  truncate: (size: number) => void;
  write: (buffer: Uint8Array, options: { at: number }) => number;
  flush: () => void;
  close: () => void;
}
type SyncFileHandle = FileSystemFileHandle & {
  createSyncAccessHandle: () => Promise<SyncAccessHandle>;
};

/**
 * Copies a file into the design's folder in OPFS, a piece at a time. It runs in a worker because a sync access
 * handle is the one way to write OPFS that every browser has, Safari on iOS included (it has no
 * `createWritable`), and because a video is too big to hold in memory at once on a phone.
 */
const api: MediaStoreApi = {
  save: async (designId, name, file, kind = "media") => {
    const root = await navigator.storage.getDirectory();
    const designs = await root.getDirectoryHandle("designs", { create: true });
    const design = await designs.getDirectoryHandle(designId, { create: true });
    const media = await design.getDirectoryHandle(kind, { create: true });
    const handle = (await media.getFileHandle(name, {
      create: true,
    })) as SyncFileHandle;
    const access = await handle.createSyncAccessHandle();
    try {
      access.truncate(0);
      let at = 0;
      const reader = file.stream().getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        at += access.write(value, { at });
      }
      access.flush();
    } catch (error) {
      access.close();
      // Half a copy is no copy: it would be read as the whole video next time.
      await media.removeEntry(name).catch(() => {});
      throw error;
    }
    access.close();
  },
};

expose(api);
