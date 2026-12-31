import type { DesignObject } from "../objects/registry";
import { endOf } from "./timeline";

/** Float noise: two clips that only touch do not overlap. */
const TOUCH = 1e-6;

const overlaps = (a: DesignObject, b: DesignObject) =>
  a.start < endOf(b) - TOUCH && b.start < endOf(a) - TOUCH;

/**
 * The timeline's rows, the top layer first. Layers next to each other share a row when they are of one kind and
 * never on screen together, so a cut video stays one row. Only neighbours share: what is above what stays as it is.
 *
 * `objects` are the design's, the bottom layer first.
 */
export function lanesOf(objects: readonly DesignObject[]): DesignObject[][] {
  const lanes: DesignObject[][] = [];
  for (let index = objects.length - 1; index >= 0; index--) {
    const object = objects[index]!;
    const lane = lanes.at(-1);
    const fits = lane?.every(
      (other) => other.kind === object.kind && !overlaps(other, object),
    );
    if (lane && fits) lane.push(object);
    else lanes.push([object]);
  }
  return lanes;
}

export const laneIndexOf = (
  lanes: readonly (readonly DesignObject[])[],
  id: string | null,
) => lanes.findIndex((lane) => lane.some((object) => object.id === id));

/**
 * The layer a clip dropped on `row` belongs to (see `moveToLayer`): just above that row's clips when it came from
 * below, just below them when it came from above. Null when it stays in its own row.
 */
export function layerForRow(
  objects: readonly DesignObject[],
  id: string,
  row: number,
): number | null {
  const lanes = lanesOf(objects);
  const own = laneIndexOf(lanes, id);
  const target = lanes[row];
  if (!target || row === own) return null;
  const layers = target.map((object) => objects.indexOf(object));
  return row < own ? Math.max(...layers) : Math.min(...layers);
}
