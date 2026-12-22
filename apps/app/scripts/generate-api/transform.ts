// scripts/generate-api/transform.ts
import ts from "typescript";

/**
 * Simple and robust transform for binary fields.
 * Converts:
 *   type: string, format: binary  → File
 *   type: array, items.format: binary → File[]
 */
export function makeBinaryTransform(target: "File" | "Blob" = "File") {
  const TARGET = ts.factory.createTypeReferenceNode(target);
  const NULL = ts.factory.createLiteralTypeNode(ts.factory.createNull());

  const isBinaryString = (s: any) =>
    s?.type === "string" && s?.format === "binary";

  const isBinaryArray = (s: any) =>
    s?.type === "array" &&
    s?.items?.type === "string" &&
    s?.items?.format === "binary";

  return function transform(schema: any): ts.TypeNode | undefined {
    // string($binary) → File | File | null
    if (isBinaryString(schema)) {
      return schema.nullable
        ? ts.factory.createUnionTypeNode([TARGET, NULL])
        : TARGET;
    }

    // array<string($binary)> → File[] | File[] | null
    if (isBinaryArray(schema)) {
      const ARR = ts.factory.createArrayTypeNode(TARGET);
      return schema.nullable
        ? ts.factory.createUnionTypeNode([ARR, NULL])
        : ARR;
    }

    // else → untouched
  };
}

const RECURSIVE_JSON_HEADER = [
  "type GeneratedJsonValue =",
  "  | string",
  "  | number",
  "  | boolean",
  "  | null",
  "  | { readonly [key: string]: GeneratedJsonValue }",
  "  | readonly GeneratedJsonValue[];",
  "type GeneratedJsonObject = { readonly [key: string]: GeneratedJsonValue };",
  "type GeneratedJsonArray = readonly GeneratedJsonValue[];",
].join("\n");

const RECURSIVE_JSON_REPLACEMENTS: ReadonlyArray<[RegExp, string]> = [
  [
    /readonly "JsonArray-(Input|Output)": readonly components\["schemas"\]\["JsonValue-\1"\]\[\];/g,
    'readonly "JsonArray-$1": GeneratedJsonArray;',
  ],
  [
    /readonly "JsonObject-(Input|Output)": \{\s*readonly \[key: string\]: components\["schemas"\]\["JsonValue-\1"\];\s*\};/g,
    'readonly "JsonObject-$1": GeneratedJsonObject;',
  ],
  [
    /readonly "JsonValue-(Input|Output)": components\["schemas"\]\["JsonObject-\1"\] \| components\["schemas"\]\["JsonArray-\1"\] \| string \| number \| boolean \| null;/g,
    'readonly "JsonValue-$1": GeneratedJsonValue;',
  ],
];

/**
 * Replaces openapi-typescript's mutually recursive indexed-access Json* aliases
 * (which trigger TS2502 in tsc/tsrs) with direct recursive TypeScript aliases.
 */
export function normalizeRecursiveJsonTypes(source: string): string {
  let updated = source;
  let changed = false;
  for (const [pattern, replacement] of RECURSIVE_JSON_REPLACEMENTS) {
    const next = updated.replace(pattern, replacement);
    if (next !== updated) {
      changed = true;
      updated = next;
    }
  }
  if (!changed || updated.includes("type GeneratedJsonValue =")) {
    return updated;
  }
  return `${RECURSIVE_JSON_HEADER}\n\n${updated}`;
}
