export const DESIGN_KINDS = [
  "export-job",
  "export-chunk",
  "export-output",
  "snapshot",
  "draft",
  "thumbnail",
  "waveform",
  "proxy",
] as const;
export type DesignKind = (typeof DESIGN_KINDS)[number];

const UUID = /^[0-9a-f-]{36}$/;
const GLOBAL = /^meta\/[a-z-]+$/;

function checked(designId: string): string {
  if (!UUID.test(designId)) throw new Error(`Not a design id: ${designId}`);
  return designId;
}

export const designPrefix = (designId: string) =>
  `design/${checked(designId)}/`;
export const designKey = (designId: string, kind: DesignKind, id: string) =>
  `${designPrefix(designId)}${kind}/${id}`;
export const metaKey = (designId: string) => `${designPrefix(designId)}meta`;
export const assetKey = (sha256: string) => `asset/${sha256}`;
/** Data that belongs to the device, not to a design. The `spike-*` ones are written only by the dev spike page. */
export type GlobalName = "benchmark" | "spike-description" | "spike-buffer";
/** Data that belongs to the device, not to a design (the benchmark). The only keys outside `design/`. */
export const globalKey = (name: GlobalName) => `meta/${name}`;
export const opfsPath = (designId: string, kind: DesignKind, file: string) =>
  `designs/${checked(designId)}/${kind}/${file}`;

export const isGlobalKey = (key: string) => GLOBAL.test(key);

export interface ParsedKey {
  designId: string;
  kind: DesignKind | "meta";
  id: string;
}

const isKind = (value: string): value is DesignKind =>
  (DESIGN_KINDS as readonly string[]).includes(value);

/** Null for any key this feature did not make: the janitor leaves such keys alone. */
export function parseKey(key: string): ParsedKey | null {
  const [root, designId, kind, ...rest] = key.split("/");
  if (root !== "design" || !designId || !UUID.test(designId)) return null;
  if (kind === "meta" && rest.length === 0) {
    return { designId, kind: "meta", id: "" };
  }
  const id = rest.join("/");
  if (!kind || !isKind(kind) || id === "") return null;
  return { designId, kind, id };
}
