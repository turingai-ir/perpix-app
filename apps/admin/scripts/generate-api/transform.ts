// scripts/generate-api/transform.ts
import ts from "typescript";

/**
 * Simple and robust transform for binary fields.
 * Converts:
 *   type: string, format: binary  → File
 *   type: array, items.format: binary → File[]
 */
type SchemaShape = {
  type?: unknown;
  format?: string;
  nullable?: boolean;
  items?: SchemaShape;
};

export function makeBinaryTransform(target: "File" | "Blob" = "File") {
  const TARGET = ts.factory.createTypeReferenceNode(target);
  const NULL = ts.factory.createLiteralTypeNode(ts.factory.createNull());

  const isBinaryString = (s: SchemaShape) =>
    s?.type === "string" && s?.format === "binary";

  const isBinaryArray = (s: SchemaShape) =>
    s?.type === "array" &&
    s?.items?.type === "string" &&
    s?.items?.format === "binary";

  return function transform(schema: SchemaShape): ts.TypeNode | undefined {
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

/**
 * Recursive JSON schemas (JsonValue -> JsonArray -> JsonValue) are emitted as
 * interface properties, which TypeScript rejects as circular (TS2502).
 * Break the cycle by typing the container elements as `unknown`; JsonValue
 * stays the precise union of the (now non-circular) members.
 */
export function makeJsonCycleTransform() {
  const UNKNOWN = ts.factory.createKeywordTypeNode(
    ts.SyntaxKind.UnknownKeyword,
  );

  return function transform(
    _schema: unknown,
    options?: { path?: string },
  ): ts.TypeNode | undefined {
    // FastAPI splits a schema used both ways into `-Input` and `-Output`.
    const name = options?.path
      ?.split("/")
      .pop()
      ?.replace(/-(Input|Output)$/, "");
    if (options?.path?.startsWith("#/components/schemas/") !== true) return;

    if (name === "JsonArray") {
      return ts.factory.createTypeOperatorNode(
        ts.SyntaxKind.ReadonlyKeyword,
        ts.factory.createArrayTypeNode(UNKNOWN),
      );
    }
    if (name === "JsonObject") {
      return ts.factory.createTypeLiteralNode([
        ts.factory.createIndexSignature(
          [ts.factory.createModifier(ts.SyntaxKind.ReadonlyKeyword)],
          [
            ts.factory.createParameterDeclaration(
              undefined,
              undefined,
              "key",
              undefined,
              ts.factory.createKeywordTypeNode(ts.SyntaxKind.StringKeyword),
            ),
          ],
          UNKNOWN,
        ),
      ]);
    }
  };
}

/**
 * openapi-typescript@7.13 emits broken `ReadonlyArray<...>` annotations for
 * array-item enums (missing `[number]`) including nullable `["array", "null"]`.
 */
export function fixArrayEnumValueTypes(
  source: string,
  openapi: {
    components?: {
      schemas?: Record<
        string,
        {
          properties?: Record<
            string,
            { type?: string | string[]; items?: { enum?: unknown } }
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
        const raw = `FlattenedDeepRequired<components>["schemas"]["${schemaName}"]["${propName}"]`;
        const isNullable =
          Array.isArray(prop.type) && prop.type.includes("null");
        const fixed = isNullable
          ? `NonNullable<${raw}>[number]`
          : `${raw}[number]`;
        updated = updated.replaceAll(`${raw}\n>`, `${fixed}\n>`);
        updated = updated.replaceAll(`${raw}>`, `${fixed}>`);
      }
    }
  }
  return updated;
}
