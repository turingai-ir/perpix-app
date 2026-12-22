import assert from "node:assert/strict";
import test from "node:test";

import { normalizeRecursiveJsonTypes } from "./transform.ts";

test("replaces circular indexed-access Json* aliases with valid recursive types", () => {
  const input = [
    'export interface components { schemas: {',
    '  readonly "JsonArray-Input": readonly components["schemas"]["JsonValue-Input"][];',
    '  readonly "JsonArray-Output": readonly components["schemas"]["JsonValue-Output"][];',
    '  readonly "JsonObject-Input": {',
    '      readonly [key: string]: components["schemas"]["JsonValue-Input"];',
    '  };',
    '  readonly "JsonObject-Output": {',
    '      readonly [key: string]: components["schemas"]["JsonValue-Output"];',
    '  };',
    '  readonly "JsonValue-Input": components["schemas"]["JsonObject-Input"] | components["schemas"]["JsonArray-Input"] | string | number | boolean | null;',
    '  readonly "JsonValue-Output": components["schemas"]["JsonObject-Output"] | components["schemas"]["JsonArray-Output"] | string | number | boolean | null;',
    '} }',
  ].join("\n");

  const output = normalizeRecursiveJsonTypes(input);

  assert.match(output, /type GeneratedJsonValue =/);
  assert.match(output, /readonly "JsonArray-Input": GeneratedJsonArray;/);
  assert.match(output, /readonly "JsonObject-Output": GeneratedJsonObject;/);
  assert.match(output, /readonly "JsonValue-Input": GeneratedJsonValue;/);
  assert.doesNotMatch(output, /components\["schemas"\]\["JsonValue-/);
  assert.equal(normalizeRecursiveJsonTypes(output), output);
});
