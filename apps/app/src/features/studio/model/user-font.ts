/** The families a user's own fonts are drawn under: a prefix and the first bytes of the file's hash, so the same file is the same family anywhere. */
export const USER_FONT_PREFIX = "uf-";
const HASH_LENGTH = 12;

/** The biggest font file taken: a font for a caption is far smaller, and a bigger file only costs the phone memory. */
export const MAX_FONT_BYTES = 8 * 1024 * 1024;
export const FONT_EXTENSIONS = ["ttf", "otf", "woff", "woff2"] as const;
/** What the file picker offers. */
export const FONT_ACCEPT = [
  ...FONT_EXTENSIONS.map((extension) => `.${extension}`),
  "font/ttf",
  "font/otf",
  "font/woff",
  "font/woff2",
].join(",");

/** A font the user brought, as the library lists it. */
export interface UserFont {
  /** The family a caption draws with. */
  family: string;
  /** What the user sees: the file's name. */
  name: string;
  size: number;
  addedAt: number;
}

/** The family for a file whose hash (hexadecimal) is `hash`. */
export const userFontFamily = (hash: string): string =>
  `${USER_FONT_PREFIX}${hash.slice(0, HASH_LENGTH)}`;

export const isUserFont = (family: string): boolean =>
  new RegExp(`^${USER_FONT_PREFIX}[0-9a-f]{${HASH_LENGTH}}$`).test(family);

/** A file's name without its extension, trimmed and kept short enough to sit on a chip. */
export const fontNameOf = (fileName: string, max = 32): string => {
  const bare = fileName
    .replace(/\.[^./\\]*$/, "")
    .replace(/[_]+/g, " ")
    .trim();
  const name = bare.length > 0 ? bare : "Font";
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
};

export type FontProblem = "type" | "size";

/** Why a file cannot be a font, judged by what is known before it is read; null when it may be. */
export const fontProblem = (file: {
  name: string;
  size: number;
}): FontProblem | null => {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!(FONT_EXTENSIONS as readonly string[]).includes(extension))
    return "type";
  if (file.size <= 0) return "type";
  return file.size > MAX_FONT_BYTES ? "size" : null;
};
