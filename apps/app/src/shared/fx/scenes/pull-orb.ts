import { Graphics } from "pixi.js";

import type { FxSceneFactory } from "../engine";
import { PULL_THRESHOLD, pullState } from "../pull-state";

/** A glass orb that grows as you pull the page down and spins while it refreshes. */
export const pullOrbScene: FxSceneFactory = ({ stage, width }) => {
  const orb = new Graphics();
  stage.addChild(orb);
  let spin = 0;
  let shown = 0;

  return {
    update(dt) {
      const target = pullState.refreshing
        ? PULL_THRESHOLD
        : Math.min(pullState.distance, PULL_THRESHOLD * 1.4);
      shown += (target - shown) * Math.min(0.35 * dt, 1);
      if (shown < 1) {
        orb.visible = false;
        return;
      }
      const p = Math.min(shown / PULL_THRESHOLD, 1.2);
      spin += dt * (pullState.refreshing ? 0.14 : 0.02);
      orb.visible = true;
      orb.clear();
      const cx = width() / 2;
      const cy = 56 + shown * 0.5;
      const r = 8 + p * 12;
      orb
        .circle(cx, cy, r)
        .fill({ color: 0x8b5cf6, alpha: 0.28 * Math.min(p, 1) });
      orb.circle(cx, cy, r).stroke({ color: 0xffffff, width: 1.2, alpha: 0.4 });
      for (let i = 0; i < 3; i++) {
        const a = spin + (i * Math.PI * 2) / 3;
        orb
          .circle(cx + Math.cos(a) * r * 1.5, cy + Math.sin(a) * r * 1.5, 2.4)
          .fill({
            color: i === 0 ? 0x38bdf8 : 0xe879f9,
            alpha: 0.8 * Math.min(p, 1),
          });
      }
    },
    destroy() {
      orb.destroy();
    },
  };
};
