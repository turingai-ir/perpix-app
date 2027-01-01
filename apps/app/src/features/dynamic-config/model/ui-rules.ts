// The four things the app needs from JSON Forms' core, whose runtime brings all of lodash onto the
// generation pages. Its types are still used; `ui-rules.test.ts` holds these to its behaviour.
import type { ControlElement, Layout, UISchemaElement } from "@jsonforms/core";

import { isRecord } from "./schema-guards";

export const isControlElement = (
  element: UISchemaElement,
): element is ControlElement => element.type === "Control";

export const isLayout = (element: UISchemaElement): element is Layout =>
  (element as Partial<Layout>).elements !== undefined;

const decodePointer = (segment: string) =>
  segment.replace(/~1/g, "/").replace(/~0/g, "~");

/** `#/properties/a/properties/b` as `a.b`. */
export function toDataPath(scope: string): string {
  const segments = scope
    .replace(/(anyOf|allOf|oneOf)\/\d+\//g, "")
    .replace(/(then|else)\//g, "")
    .split("/")
    .map(decodePointer);
  const first = segments[0] === "#" || segments[0] === "" ? 2 : 1;

  return segments
    .filter((_, index) => index >= first && (index - first) % 2 === 0)
    .join(".");
}

function resolveData(data: unknown, path: string): unknown {
  if (!path) return data;

  return path
    .split(".")
    .reduce<unknown>(
      (current, key) =>
        current && Object.hasOwn(current, key)
          ? (current as Record<string, unknown>)[key]
          : undefined,
      data,
    );
}

interface SchemaValidator {
  validate: (schema: object, data: unknown) => unknown;
}

function isFulfilled(
  condition: unknown,
  data: unknown,
  ajv: SchemaValidator,
): boolean {
  if (!isRecord(condition)) return true;

  const conditions = Array.isArray(condition.conditions)
    ? condition.conditions
    : [];
  if (condition.type === "AND") {
    return conditions.every((child) => isFulfilled(child, data, ajv));
  }
  if (condition.type === "OR") {
    return conditions.some((child) => isFulfilled(child, data, ajv));
  }

  const scope = typeof condition.scope === "string" ? condition.scope : "";
  const value = resolveData(data, toDataPath(scope));
  if (condition.type === "LEAF") return value === condition.expectedValue;
  if (!("schema" in condition)) return true;
  if (condition.failWhenUndefined && value === undefined) return false;

  return Boolean(ajv.validate(condition.schema as object, value));
}

/** Whether a control with a `SHOW` or `HIDE` rule is on screen for these values. */
export function evalVisibility(
  element: UISchemaElement,
  data: unknown,
  ajv: SchemaValidator,
): boolean {
  if (!element.rule) return true;
  const { effect, condition } = element.rule;
  if (effect !== "HIDE" && effect !== "SHOW") return true;

  const fulfilled = isFulfilled(condition, data, ajv);
  return effect === "SHOW" ? fulfilled : !fulfilled;
}
