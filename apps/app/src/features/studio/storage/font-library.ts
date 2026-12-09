import {
  fontNameOf,
  fontProblem,
  isUserFont,
  userFontFamily,
  type FontProblem,
  type UserFont,
} from "../model/user-font";
import { registerFont } from "../objects/caption/font-registry";
import { localStore } from "./local-store";

/** Why a file did not become a font of the library. */
export class FontRejected extends Error {
  constructor(readonly reason: FontProblem | "broken" | "storage") {
    super(`The font was rejected: ${reason}`);
    this.name = "FontRejected";
  }
}

const dataName = (family: string) => `font-${family.slice(3)}` as const;

const isFontRecord = (value: unknown): value is UserFont =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as UserFont).family === "string" &&
  isUserFont((value as UserFont).family) &&
  typeof (value as UserFont).name === "string";

/** The fonts the user has brought, oldest first. Never throws: a library that cannot be read is an empty one. */
export async function listFonts(): Promise<UserFont[]> {
  try {
    const stored = await localStore.getGlobal<unknown>("fonts");
    return Array.isArray(stored) ? stored.filter(isFontRecord) : [];
  } catch {
    return [];
  }
}

/** A font file's bytes, or null when this device does not have it. */
export async function loadFontData(
  family: string,
): Promise<ArrayBuffer | null> {
  if (!isUserFont(family)) return null;
  try {
    const data = await localStore.getGlobal<ArrayBuffer>(dataName(family));
    return data instanceof ArrayBuffer ? data : null;
  } catch {
    return null;
  }
}

const hashOf = async (data: ArrayBuffer): Promise<string> =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

/**
 * Takes a font file into the library and makes it drawable. The same file added again is the same font. Throws
 * `FontRejected` for a file that is not a font, is too big, or could not be kept on the device.
 */
export async function saveFont(file: File): Promise<UserFont> {
  const problem = fontProblem(file);
  if (problem) throw new FontRejected(problem);
  const data = await file.arrayBuffer();
  const family = userFontFamily(await hashOf(data));
  if (!(await registerFont(family, data))) throw new FontRejected("broken");

  const library = await listFonts();
  const known = library.find((font) => font.family === family);
  if (known) return known;
  const font: UserFont = {
    family,
    name: fontNameOf(file.name),
    size: file.size,
    addedAt: Date.now(),
  };
  try {
    await localStore.putGlobal(dataName(family), data);
    await localStore.putGlobal("fonts", [...library, font]);
  } catch {
    throw new FontRejected("storage");
  }
  return font;
}

/** Takes a font out of the library. Captions that use it draw with a fallback until a file of it is added again. */
export async function removeFont(family: string): Promise<void> {
  const library = await listFonts();
  await localStore.putGlobal(
    "fonts",
    library.filter((font) => font.family !== family),
  );
  await localStore.removeGlobal(dataName(family)).catch(() => undefined);
}
