import type { ObjectPainter } from "./base";
import { captionPainter } from "./caption/caption-painter";
import { cardPainter } from "./card/card-painter";
import { iconPainter } from "./icon/icon-painter";
import { imagePainter } from "./image/image-painter";
import type { DesignObject } from "./design-object";
import { textPainter } from "./text/text-painter";
import { videoPainter } from "./video/video-painter";

type Painters = {
  [K in DesignObject["kind"]]: ObjectPainter<
    Extract<DesignObject, { kind: K }>
  >;
};

/**
 * How every kind of object is drawn on a canvas (the editor, an export, a thumbnail), next to `OBJECT_DEFINITIONS`: a new kind is added to both.
 * This file and what it imports have no React and no translations, so a worker can import it.
 */
export const OBJECT_PAINTERS: Painters = {
  caption: captionPainter,
  card: cardPainter,
  image: imagePainter,
  icon: iconPainter,
  text: textPainter,
  video: videoPainter,
};

export const paintOf = <T extends DesignObject>(object: T): ObjectPainter<T> =>
  OBJECT_PAINTERS[object.kind] as unknown as ObjectPainter<T>;

/** Makes everything the kinds need to be drawn ready. */
export const loadPainterResources = (): Promise<unknown[]> =>
  Promise.all(
    Object.values(OBJECT_PAINTERS).map((painter) => painter.load?.()),
  );
