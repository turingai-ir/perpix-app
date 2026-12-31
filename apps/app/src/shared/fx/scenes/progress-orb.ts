import type { FxSceneFactory } from "../engine";
import { createRectCache } from "../rect-cache";

/** A ring of light that circles an element (the running task's icon) while work is in progress. */
export const progressOrbScene =
  (getAnchor: () => HTMLElement | null): FxSceneFactory =>
  ({ stage, Graphics }) => {
    const ring = new Graphics();
    stage.addChild(ring);
    let t = 0;
    const rects = createRectCache();

    return {
      update(dt) {
        const el = getAnchor();
        const rect = el ? rects.get(el).rect : undefined;
        if (
          !rect ||
          rect.width === 0 ||
          rect.bottom < 0 ||
          rect.top > innerHeight
        ) {
          ring.visible = false;
          return;
        }
        t += dt * 0.07;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const r = rect.width / 2 + 5;
        ring.visible = true;
        ring.clear();
        ring
          .circle(cx, cy, r)
          .stroke({ color: 0x8b5cf6, width: 1, alpha: 0.25 });
        ring
          .arc(cx, cy, r, t, t + Math.PI * 0.9)
          .stroke({ color: 0xa78bfa, width: 2.4, alpha: 0.9, cap: "round" });
        const a = t + Math.PI * 0.9;
        ring
          .circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3)
          .fill({ color: 0x38bdf8, alpha: 0.95 });
      },
      destroy() {
        rects.destroy();
        ring.destroy();
      },
    };
  };
