import type { Timing } from "../model/timeline";
import type { ObjectDefinition } from "./base";
import { captionObjectDefinition } from "./caption/caption-object";
import { cardObjectDefinition } from "./card/card-object";
import { iconObjectDefinition } from "./icon/icon-object";
import { imageObjectDefinition } from "./image/image-object";
import type { DesignObject } from "./design-object";
import { textObjectDefinition } from "./text/text-object";
import { videoObjectDefinition } from "./video/video-object";

export type { DesignObject };

type Definitions = {
  [K in DesignObject["kind"]]: ObjectDefinition<
    Extract<DesignObject, { kind: K }>
  >;
};

export const OBJECT_DEFINITIONS: Definitions = {
  caption: captionObjectDefinition,
  card: cardObjectDefinition,
  image: imageObjectDefinition,
  icon: iconObjectDefinition,
  text: textObjectDefinition,
  video: videoObjectDefinition,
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

/** The object with its clip at `timing`, within whatever limits its kind sets on its clip. */
export const withTiming = <T extends DesignObject>(
  object: T,
  timing: Timing,
): T => {
  const { retime } = definitionOf(object);
  return retime ? retime(object, timing) : { ...object, ...timing };
};

/** Makes everything the kinds need ready to draw. */
export const loadObjectResources = (): Promise<unknown[]> =>
  Promise.all(ALL_DEFINITIONS.map((definition) => definition.load?.()));
