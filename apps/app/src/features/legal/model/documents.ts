export type LegalDocument = "privacy" | "terms";

/** Each section is `pages.legal.<document>.sections.<id>` in the locale: a title and a body, one paragraph a line. */
export const LEGAL_SECTIONS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"];

const DEFAULT_MAIN_URL = "https://perpixai.ir";

export function legalUrl(document: LegalDocument): string {
  const path = `/${document}/`;
  try {
    return new URL(
      path,
      import.meta.env.VITE_PERPIX_MAIN_URL || DEFAULT_MAIN_URL,
    ).toString();
  } catch {
    return new URL(path, DEFAULT_MAIN_URL).toString();
  }
}
