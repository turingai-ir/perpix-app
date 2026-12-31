import { describe, expect, it } from "vite-plus/test";

import type { DesignObject } from "../objects/registry";
import { lanesOf, layerForRow } from "./lanes";

const clip = (id: string, start: number, duration = 2, kind = "video") =>
  ({ id, start, duration, kind }) as DesignObject;

const ids = (objects: DesignObject[]) =>
  lanesOf(objects).map((lane) => lane.map((object) => object.id).sort());

describe("lanesOf", () => {
  it("keeps the parts of a cut video in one row", () => {
    expect(ids([clip("a", 0), clip("b", 2), clip("c", 4)])).toEqual([
      ["a", "b", "c"],
    ]);
  });

  it("gives clips shown together their own rows, the top layer first", () => {
    expect(ids([clip("a", 0), clip("b", 1)])).toEqual([["b"], ["a"]]);
  });

  it("does not mix kinds, nor pull a clip past a layer between", () => {
    const objects = [clip("a", 0), clip("t", 0, 2, "text"), clip("b", 2)];
    expect(ids(objects)).toEqual([["b"], ["t"], ["a"]]);
  });
});

describe("layerForRow", () => {
  const objects = [clip("a", 0), clip("b", 2), clip("t", 0, 2, "text")];

  it("stays in its own row", () => {
    expect(layerForRow(objects, "a", 1)).toBeNull();
  });

  it("goes above a row it is carried up to, and below one it is carried down to", () => {
    expect(layerForRow(objects, "a", 0)).toBe(2);
    expect(layerForRow(objects, "t", 1)).toBe(0);
  });
});
