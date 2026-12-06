import type Konva from "konva";

/**
 * Where the design is in time, kept on the layer that draws it: a caption's picture depends on it, and a Konva
 * shape is drawn without being told the time. Whoever drives the time writes it before the layer redraws.
 */
const KEY = "designTime";

export const setLayerTime = (layer: Konva.Layer, seconds: number) => {
  layer.setAttr(KEY, seconds);
};

export const layerTime = (node: Konva.Node): number =>
  node.getLayer()?.getAttr(KEY) ?? 0;
