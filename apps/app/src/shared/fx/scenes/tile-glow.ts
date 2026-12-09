import { Container, Graphics } from "pixi.js";

import type { FxSceneFactory } from "../engine";

const REACH = 5;

/**
 * Light that follows the finger across a glass tile and swells on press, clipped to the tile's
 * rounded rect. `getTargets` returns the live tiles; rects are read each frame.
 */
export const tileGlowScene =
  (getTargets: () => HTMLElement[], color = 0xa78bfa): FxSceneFactory =>
  ({ stage, pointer }) => {
    const layer = new Container();
    stage.addChild(layer);
    const glow = new Graphics();
    for (let i = REACH; i >= 1; i--) {
      glow.circle(0, 0, i * 26).fill({ color, alpha: 0.05 });
    }
    glow.alpha = 0;
    const mask = new Graphics();
    layer.addChild(mask, glow);
    glow.mask = mask;
    let strength = 0;
    let gx = 0;
    let gy = 0;
    let swell = 1;

    return {
      update(dt) {
        const hit = getTargets().find((el) => {
          const r = el.getBoundingClientRect();
          return (
            pointer.x >= r.left &&
            pointer.x <= r.right &&
            pointer.y >= r.top &&
            pointer.y <= r.bottom
          );
        });
        const wanted = hit ? 1 : 0;
        strength += (wanted - strength) * Math.min(0.2 * dt, 1);
        if (hit) {
          const r = hit.getBoundingClientRect();
          const radius =
            parseFloat(getComputedStyle(hit).borderTopLeftRadius) || 20;
          mask
            .clear()
            .roundRect(r.left, r.top, r.width, r.height, radius)
            .fill(0xffffff);
          gx += (pointer.x - gx) * Math.min(0.35 * dt, 1);
          gy += (pointer.y - gy) * Math.min(0.35 * dt, 1);
        }
        const target = pointer.down ? 1.5 : 1;
        swell += (target - swell) * Math.min(0.2 * dt, 1);
        glow.position.set(gx, gy);
        glow.scale.set(swell);
        glow.alpha = strength;
      },
      destroy() {
        layer.destroy({ children: true });
      },
    };
  };
