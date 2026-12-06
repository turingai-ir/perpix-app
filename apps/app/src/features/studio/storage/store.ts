import type { UseStore } from "idb-keyval";

export const DB_NAME = "perpix-studio";
const STORE_NAME = "kv";
let opened: Promise<IDBDatabase> | undefined;

const open = (): Promise<IDBDatabase> =>
  (opened ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => {
      const db = request.result;
      // Another tab upgrading or deleting the database must not be blocked by this connection.
      db.onversionchange = () => {
        db.close();
        opened = undefined;
      };
      resolve(db);
    };
    request.onerror = () => {
      opened = undefined;
      reject(request.error);
    };
  }));

/** Every transaction is `relaxed`: a crash may lose the last write, which only means one chunk is rendered again. */
export const studioStore: UseStore = (mode, run) =>
  open().then((db) =>
    run(
      db
        .transaction(STORE_NAME, mode, { durability: "relaxed" })
        .objectStore(STORE_NAME),
    ),
  );

/** Closes this tab's connection so the database can be deleted. */
export async function closeStudioDb(): Promise<void> {
  const db = await opened;
  db?.close();
  opened = undefined;
}
