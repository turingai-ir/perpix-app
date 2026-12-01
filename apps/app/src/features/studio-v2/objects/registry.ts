import type { ObjectDefinition } from "./base";
import { iconObjectDefinition } from "./icon/icon-object";
import type { IconObject } from "./icon/icon-model";

/**
 * Every kind of object the editor knows. Add a kind here, and to the `DesignObject` union, and nothing else
 * needs to change.
 */
export type DesignObject = IconObject;

type Definitions = {
  [K in DesignObject["kind"]]: ObjectDefinition<
    Extract<DesignObject, { kind: K }>
  >;
};

export const OBJECT_DEFINITIONS: Definitions = {
  icon: iconObjectDefinition,
};

export const ALL_DEFINITIONS = Object.values(OBJECT_DEFINITIONS);

/**
 * The definition of an object's kind, typed for that object. The registry is keyed by `kind`, so this is the one
 * place the compiler has to be told that the entry and the object are of the same kind.
 */
export const definitionOf = <T extends DesignObject>(
  object: T,
): ObjectDefinition<T> =>
  OBJECT_DEFINITIONS[object.kind] as unknown as ObjectDefinition<T>;

/** Makes everything the kinds need ready to draw. */
export const loadObjectResources = (): Promise<unknown[]> =>
  Promise.all(ALL_DEFINITIONS.map((definition) => definition.load?.()));
