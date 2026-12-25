import { fontEpoch } from "./caption/font-registry";
import { imageEpoch } from "./image/image-registry";

/** Moves on whenever something a painter needs (a font, a picture) arrives: kept pictures are then stale. */
export const drawEpoch = (): number => fontEpoch() + imageEpoch();
