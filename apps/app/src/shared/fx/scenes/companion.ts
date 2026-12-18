import type { FxSceneFactory } from "../engine";
import { createRectCache } from "../rect-cache";

export type CompanionMood = "idle" | "working";

/**
 * The PerPix companion: a small glass orb that peeks over the launchpad, looks at your finger,
 * squishes when tapped nearby and hums faster while a generation is running.
 */
export const companionScene =
  (getAnchor: () => HTMLElement | null): FxSceneFactory =>
  ({ stage, pointer, Graphics }) => {
    const body = new Graphics();
    stage.addChild(body);
    let t = 0;
    let squish = 0;
    let blink = 0;
    let nextBlink = 120;
    let lookX = 0;
    let lookY = 0;
    const rects = createRectCache();

    return {
      update(dt) {
        const el = getAnchor();
        if (!el) {
          body.visible = false;
          return;
        }
        const rect = rects.get(el).rect;
        if (rect.bottom < 0 || rect.top > innerHeight || rect.width === 0) {
          body.visible = false;
          return;
        }
        const working = el.dataset.mood === "working";
        t += dt * (working ? 0.12 : 0.04);
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const r = rect.width / 2;
        const dx = pointer.x - cx;
        const dy = pointer.y - cy;
        const dist = Math.hypot(dx, dy);

        if (pointer.pressed && dist < r * 3) squish = 1;
        squish *= 0.88;
        nextBlink -= dt;
        if (nextBlink <= 0) {
          blink = 1;
          nextBlink = 120 + Math.random() * 240;
        }
        blink = Math.max(blink - dt * 0.15, 0);

        const near = Math.min(dist, 400) / 400;
        lookX +=
          ((dx / (dist || 1)) * r * 0.22 * (1 - near * 0.4) - lookX) * 0.2 * dt;
        lookY +=
          ((dy / (dist || 1)) * r * 0.22 * (1 - near * 0.4) - lookY) * 0.2 * dt;

        const bob = Math.sin(t * 2) * (working ? 3 : 1.6);
        const sx = 1 + squish * 0.22;
        const sy = 1 - squish * 0.22;
        body.visible = true;
        body.clear();
        body
          .ellipse(cx, cy + bob + r * 0.1, r * sx, r * sy)
          .fill({ color: 0x8b5cf6, alpha: 0.32 })
          .stroke({ color: 0xffffff, width: 1.2, alpha: 0.45 });
        body
          .ellipse(cx - r * 0.25, cy + bob - r * 0.35, r * 0.28, r * 0.14)
          .fill({ color: 0xffffff, alpha: 0.35 });
        const eyeH = r * 0.2 * (1 - blink * 0.85) * (working ? 0.7 : 1);
        for (const side of [-1, 1]) {
          body
            .ellipse(
              cx + side * r * 0.36 + lookX,
              cy + bob + r * 0.1 + lookY,
              r * 0.12,
              Math.max(eyeH, 0.6),
            )
            .fill({ color: 0xffffff, alpha: 0.95 });
        }
        if (working) {
          const a = t * 3;
          body
            .circle(
              cx + Math.cos(a) * r * 1.35,
              cy + Math.sin(a) * r * 1.35,
              2.2,
            )
            .fill({ color: 0x38bdf8, alpha: 0.85 });
        }
      },
      destroy() {
        rects.destroy();
        body.destroy();
      },
    };
  };
