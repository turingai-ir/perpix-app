import type { FxSceneFactory } from "../engine";
import { createRectCache } from "../rect-cache";

/**
 * A liquid glass bubble that slides under the active tab with a spring and stretches with its
 * speed. `getTarget` returns the active tab element; the bar's own glass blurs the bubble.
 */
export const inkBubbleScene =
  (getTarget: () => HTMLElement | null): FxSceneFactory =>
  ({ stage, Graphics }) => {
    const bubble = new Graphics();
    stage.addChild(bubble);
    let x = 0;
    let y = 0;
    let w = 0;
    let h = 0;
    let vx = 0;
    let ready = false;
    const rects = createRectCache();

    return {
      update(dt) {
        const el = getTarget();
        if (!el) {
          bubble.visible = false;
          return;
        }
        const r = rects.get(el).rect;
        if (r.width === 0) return;
        if (!ready) {
          x = r.left;
          y = r.top;
          w = r.width;
          h = r.height;
          ready = true;
        }
        const force = (r.left - x) * 0.16;
        vx = (vx + force * dt) * 0.74;
        x += vx * dt;
        y += (r.top - y) * 0.3 * dt;
        h += (r.height - h) * 0.3 * dt;
        const stretch = Math.min(Math.abs(vx) * 1.8, r.width * 0.7);
        const width = r.width + stretch;
        const left = x - (vx > 0 ? 0 : stretch);
        w = width;
        bubble.visible = true;
        bubble
          .clear()
          .roundRect(left, y, w, h, Math.min(h / 2, 22))
          .fill({ color: 0x8b5cf6, alpha: 0.2 })
          .stroke({ color: 0xffffff, width: 1, alpha: 0.28 });
      },
      destroy() {
        rects.destroy();
        bubble.destroy();
      },
    };
  };
