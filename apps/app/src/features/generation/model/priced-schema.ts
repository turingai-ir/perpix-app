import type { JsonConfigSchema } from "@/features/dynamic-config/model";

export const NON_PRICED_TEXT_FIELDS: ReadonlySet<string> = new Set([
  "prompt",
  "negative_prompt",
]);

/**
 * What the backend prices: the form's own clean values, which leave out hidden fields and empty ones (an empty
 * list is not a reference), without the text it does not price.
 */
export function pricedValues(values: Record<string, unknown>) {
  const priced: Record<string, unknown> = {};
  for (const key of Object.keys(values).sort()) {
    if (NON_PRICED_TEXT_FIELDS.has(key) || values[key] === undefined) continue;
    priced[key] = values[key];
  }
  return priced;
}

type SchemaNode = Record<string, unknown>;

/**
 * The model's schema as the estimate reads it: the same, but asking for nothing it does not price. Each mode of
 * a model asks for its prompt inside its own conditional branch, so the branches are walked too. `if` and `not`
 * stay as they are: loosening them would invert their meaning.
 */
export function pricedSchema(schema: JsonConfigSchema): JsonConfigSchema {
  return withoutTextDemands(schema as SchemaNode) as JsonConfigSchema;
}

function withoutTextDemands(node: SchemaNode): SchemaNode {
  const priced: SchemaNode = { ...node };
  if (Array.isArray(node.required)) {
    priced.required = node.required.filter(
      (name) => !NON_PRICED_TEXT_FIELDS.has(name as string),
    );
  }
  if (isNode(node.then)) priced.then = withoutTextDemands(node.then);
  if (isNode(node.else)) priced.else = withoutTextDemands(node.else);
  if (Array.isArray(node.allOf)) {
    priced.allOf = node.allOf.map((branch: SchemaNode) =>
      withoutTextDemands(branch),
    );
  }
  // A choice such as "a prompt or a list of prompts" is about the text alone: without it nothing is left to ask.
  for (const keyword of ["anyOf", "oneOf"] as const) {
    const branches = node[keyword];
    if (Array.isArray(branches) && branches.some(demandsText)) {
      delete priced[keyword];
    }
  }
  return priced;
}

function demandsText(branch: unknown): boolean {
  return (
    isNode(branch) &&
    Array.isArray(branch.required) &&
    branch.required.some((name) => NON_PRICED_TEXT_FIELDS.has(name as string))
  );
}

function isNode(value: unknown): value is SchemaNode {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
