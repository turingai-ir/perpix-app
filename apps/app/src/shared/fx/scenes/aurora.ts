import { Container, Graphics } from "pixi.js";

import type { FxSceneFactory } from "../engine";

const BLOBS = [
  { color: 0xa855f7, r: 0.42, fx: 0.13, fy: 0.11, px: 0, py: 1.2 },
  { color: 0x38bdf8, r: 0.36, fx: 0.1, fy: 0.14, px: 2.1, py: 0.4 },
  { color: 0xe879f9, r: 0.3, fx: 0.12, fy: 0.09, px: 4.2, py: 2.6 },
];
const RINGS = 16;

/** Slow soft colour fields that drift behind the glass; the Backdrop stays underneath. */
export const auroraScene: FxSceneFactory = ({ stage, width, height }) => {
  const layer = new Container();
  stage.addChildAt(layer, 0);
  const blobs = BLOBS.map((def) => {
    const g = new Graphics();
    for (let i = RINGS; i >= 1; i--) {
      g.circle(0, 0, (def.r * 100 * i) / RINGS).fill({
        color: def.color,
        alpha: 0.05,
      });
    }
    layer.addChild(g);
    return { g, def };
  });
  let t = 0;

  return {
    update(dt) {
      t += dt * 0.004;
      const w = width();
      const h = height();
      const base = Math.max(w, h) / 100;
      for (const { g, def } of blobs) {
        g.scale.set(base * 1.6);
        g.position.set(
          w * (0.5 + 0.38 * Math.sin(t * def.fx * 10 + def.px)),
          h * (0.5 + 0.38 * Math.cos(t * def.fy * 10 + def.py)),
        );
      }
    },
    destroy() {
      layer.destroy({ children: true });
    },
  };
};
