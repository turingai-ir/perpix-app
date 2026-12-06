import { localStore } from "../storage/local-store";

/** The picture of a design as the list shows it, kept on this device: a design's videos never leave it. */
export interface DesignThumbnail {
  /** The objects on a transparent ground, in the design's own proportions. */
  image: Blob;
  /** What is behind them, as CSS. */
  background: string;
}

const ID = "card";

export const saveThumbnail = (designId: string, thumbnail: DesignThumbnail) =>
  localStore.put(designId, "thumbnail", ID, thumbnail);

export const loadThumbnail = (designId: string) =>
  localStore.get<DesignThumbnail>(designId, "thumbnail", ID);
