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

/**
 * openapi-typescript@7.13 emits broken `ReadonlyArray<...>` annotations for
 * array-item enums (missing `[number]`) and enums nested under nullable objects.
 */
export function fixArrayEnumValueTypes(
  source: string,
  openapi: {
    paths?: Record<
      string,
      Record<
        string,
        {
          parameters?: Array<{
            in?: string;
            name?: string;
            schema?: { type?: string | string[]; items?: { enum?: unknown } };
          }>;
        }
      >
    >;
    components?: {
      schemas?: Record<
        string,
        {
          properties?: Record<
            string,
            {
              type?: string | string[];
              items?: { enum?: unknown };
              properties?: Record<string, { enum?: unknown }>;
            }
          >;
        }
      >;
    };
  },
): string {
  const isArrayType = (t?: string | string[]) =>
    t === "array" || (Array.isArray(t) && t.includes("array"));
  const schemas = openapi.components?.schemas ?? {};
  let updated = source;
  for (const [schemaName, schema] of Object.entries(schemas)) {
    for (const [propName, prop] of Object.entries(schema.properties ?? {})) {
      if (isArrayType(prop.type) && Array.isArray(prop.items?.enum)) {
        const ref = `["schemas"]["${schemaName}"]["${propName}"]`;
        updated = updated.replaceAll(`${ref}\n>`, `${ref}[number]\n>`);
        updated = updated.replaceAll(`${ref}>`, `${ref}[number]>`);
      }
      const nullable =
        Array.isArray(prop.type) && prop.type.includes("null");
      if (nullable && prop.properties) {
        for (const [nestedName, nested] of Object.entries(prop.properties)) {
          if (Array.isArray(nested.enum)) {
            const target = `FlattenedDeepRequired<components>["schemas"]["${schemaName}"]["${propName}"]["${nestedName}"]`;
            const fixed = `NonNullable<FlattenedDeepRequired<components>["schemas"]["${schemaName}"]["${propName}"]>["${nestedName}"]`;
            updated = updated.replaceAll(target, fixed);
          }
        }
      }
    }
  }
  for (const [routePath, methods] of Object.entries(openapi.paths ?? {})) {
    for (const [method, op] of Object.entries(methods ?? {})) {
      for (const param of op.parameters ?? []) {
        if (
          param.in === "query" &&
          param.name &&
          isArrayType(param.schema?.type) &&
          Array.isArray(param.schema.items?.enum)
        ) {
          const raw = `FlattenedDeepRequired<paths>["${routePath}"]["${method}"]["parameters"]["query"]["${param.name}"]`;
          const isNullable =
            Array.isArray(param.schema.type) &&
            param.schema.type.includes("null");
          const fixed = isNullable ? `NonNullable<${raw}>[number]` : `${raw}[number]`;
          updated = updated.replaceAll(`${raw}>`, `${fixed}>`);
        }
      }
    }
  }
  return updated;
}
