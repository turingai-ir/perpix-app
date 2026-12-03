import { DESIGN_KINDS, type DesignKind } from "./keys";

const ROOT = "designs";

type Directory = FileSystemDirectoryHandle;

const isMissing = (error: unknown) =>
  error instanceof DOMException && error.name === "NotFoundError";

async function designsDirectory(create = false): Promise<Directory | null> {
  if (typeof navigator === "undefined" || !navigator.storage?.getDirectory) {
    return null;
  }
  try {
    const root = await navigator.storage.getDirectory();
    return await root.getDirectoryHandle(ROOT, { create });
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

async function directoryOf(
  designId: string,
  kind: DesignKind,
  create: boolean,
): Promise<Directory | null> {
  const designs = await designsDirectory(create);
  if (!designs) return null;
  try {
    const design = await designs.getDirectoryHandle(designId, { create });
    return await design.getDirectoryHandle(kind, { create });
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

/** A file being written: chunks are appended and `close` makes them the file. */
export async function writeStream(
  designId: string,
  kind: DesignKind,
  file: string,
): Promise<FileSystemWritableFileStream> {
  const directory = await directoryOf(designId, kind, true);
  if (!directory) throw new Error("OPFS is not available");
  const handle = await directory.getFileHandle(file, { create: true });
  return handle.createWritable();
}

export async function readFile(
  designId: string,
  kind: DesignKind,
  file: string,
): Promise<File | null> {
  const directory = await directoryOf(designId, kind, false);
  if (!directory) return null;
  try {
    return await (await directory.getFileHandle(file)).getFile();
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

export async function removeFile(
  designId: string,
  kind: DesignKind,
  file: string,
): Promise<void> {
  const directory = await directoryOf(designId, kind, false);
  if (!directory) return;
  try {
    await directory.removeEntry(file);
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
}

async function namesIn(directory: Directory): Promise<string[]> {
  const names: string[] = [];
  for await (const name of directory.keys()) names.push(name);
  return names;
}

/** Every file of one design as `designs/<id>/<kind>/<file>`. */
export async function listDesignFiles(designId: string): Promise<string[]> {
  const designs = await designsDirectory();
  if (!designs) return [];
  const files: string[] = [];
  try {
    const design = await designs.getDirectoryHandle(designId);
    for (const kind of DESIGN_KINDS) {
      const directory = await design.getDirectoryHandle(kind).catch(() => null);
      if (!directory) continue;
      for (const file of await namesIn(directory)) {
        files.push(`${ROOT}/${designId}/${kind}/${file}`);
      }
    }
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
  return files;
}

export async function listAllFiles(): Promise<string[]> {
  const designs = await designsDirectory();
  if (!designs) return [];
  const ids = await namesIn(designs);
  const lists = await Promise.all(ids.map((id) => listDesignFiles(id)));
  return lists.flat();
}

export async function removePath(path: string): Promise<void> {
  const [, designId, kind, ...file] = path.split("/");
  if (!designId || !kind || file.length === 0) return;
  await removeFile(designId, kind as DesignKind, file.join("/"));
}

export async function removeDesignFolder(designId: string): Promise<void> {
  const designs = await designsDirectory();
  if (!designs) return;
  try {
    await designs.removeEntry(designId, { recursive: true });
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
}

export async function removeAllFiles(): Promise<void> {
  if (typeof navigator === "undefined" || !navigator.storage?.getDirectory) {
    return;
  }
  const root = await navigator.storage.getDirectory();
  try {
    await root.removeEntry(ROOT, { recursive: true });
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
}
