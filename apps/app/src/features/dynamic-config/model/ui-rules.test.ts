import * as jsonForms from "@jsonforms/core";
import Ajv2020 from "ajv/dist/2020.js";
import { describe, expect, it } from "vite-plus/test";

import {
  evalVisibility,
  isControlElement,
  isLayout,
  toDataPath,
} from "./ui-rules";

const ajv = new Ajv2020({ strict: false });

const SCOPES = [
  "#/properties/size",
  "#/properties/audio/properties/voice",
  "/properties/size",
  "#/allOf/0/then/properties/size",
  "#/anyOf/1/properties/a~1b",
  "#",
  "",
];

const schema = {
  scope: "#/properties/mode",
  schema: { const: "video" },
};
const leaf = {
  type: "LEAF",
  scope: "#/properties/audio/properties/on",
  expectedValue: true,
};
const CONDITIONS = [
  schema,
  { ...schema, failWhenUndefined: true },
  { scope: "#/properties/mode", schema: { not: { const: "video" } } },
  { scope: "#", schema: { required: ["mode"] } },
  leaf,
  { type: "AND", conditions: [schema, leaf] },
  { type: "OR", conditions: [schema, leaf] },
  { type: "AND", conditions: [] },
  { type: "OR", conditions: [] },
  {},
];
const VALUES = [
  {},
  { mode: "video" },
  { mode: "image", audio: { on: true } },
  { mode: "video", audio: { on: false } },
  { audio: null },
];

describe("ui rules behave as JSON Forms does", () => {
  it("reads a scope as a data path", () => {
    for (const scope of SCOPES) {
      expect(toDataPath(scope), scope).toBe(jsonForms.toDataPath(scope));
    }
  });

  it("tells controls from layouts", () => {
    for (const element of [
      { type: "Control", scope: "#/properties/a" },
      { type: "VerticalLayout", elements: [] },
      { type: "Label" },
    ]) {
      expect(isControlElement(element)).toBe(
        jsonForms.isControlElement(element),
      );
      expect(isLayout(element)).toBe(jsonForms.isLayout(element as never));
    }
  });

  it("shows and hides the same controls", () => {
    for (const effect of ["SHOW", "HIDE", "DISABLE"]) {
      for (const condition of CONDITIONS) {
        for (const values of VALUES) {
          const element = {
            type: "Control",
            scope: "#/properties/x",
            rule: { effect, condition },
          } as never;

          expect(
            evalVisibility(element, values, ajv),
            JSON.stringify({ effect, condition, values }),
          ).toBe(
            jsonForms.evalVisibility(element, values, "", ajv as never, {}),
          );
        }
      }
    }
  });
});
