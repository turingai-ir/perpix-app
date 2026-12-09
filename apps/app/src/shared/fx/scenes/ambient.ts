import { Container, Graphics } from "pixi.js";

import type { FxSceneFactory } from "../engine";

const COLORS = [0xa855f7, 0x38bdf8, 0xe879f9];

interface Dot {
  g: Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  base: number;
  phase: number;
}
interface Fading {
  g: Graphics;
  age: number;
  max: number;
  grow: number;
}

/** Floating motes, press ripples and a short particle trail behind the pointer. */
export const ambientScene: FxSceneFactory = ({
  stage,
  pointer,
  width,
  height,
}) => {
  const layer = new Container();
  stage.addChild(layer);
  const count = width() < 640 ? 18 : 28;
  const dots: Dot[] = [];
  for (let i = 0; i < count; i++) {
    const r = 1.4 + Math.random() * 2.4;
    const g = new Graphics()
      .circle(0, 0, r)
      .fill({ color: COLORS[i % COLORS.length], alpha: 0.5 });
    const x = Math.random() * width();
    const y = Math.random() * height();
    g.position.set(x, y);
    layer.addChild(g);
    dots.push({
      g,
      x,
      y,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.12 - Math.random() * 0.22,
      base: 0.22 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
    });
  }
  const fading: Fading[] = [];
  let t = 0;
  let lastTrail = 0;

  const spawn = (x: number, y: number, kind: "ripple" | "trail") => {
    if (fading.length > 40) return;
    const g = new Graphics();
    if (kind === "ripple") {
      g.circle(0, 0, 12).stroke({ color: 0xc084fc, width: 1.5, alpha: 0.55 });
    } else {
      g.circle(0, 0, 2.2).fill({
        color: COLORS[Math.floor(Math.random() * 3)],
        alpha: 0.7,
      });
    }
    g.position.set(x, y);
    layer.addChild(g);
    fading.push({
      g,
      age: 0,
      max: kind === "ripple" ? 42 : 26,
      grow: kind === "ripple" ? 3.5 : 0.8,
    });
  };

  return {
    update(dt) {
      t += dt * 0.03;
      const w = width();
      const h = height();
      for (const d of dots) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y < -10) d.y = h + 10;
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        d.g.position.set(d.x, d.y);
        d.g.alpha = d.base + Math.sin(t + d.phase) * 0.14;
      }
      if (pointer.pressed) spawn(pointer.x, pointer.y, "ripple");
      const now = performance.now();
      if (pointer.down && pointer.speed > 0.3 && now - lastTrail > 45) {
        lastTrail = now;
        spawn(pointer.x, pointer.y, "trail");
      }
      for (let i = fading.length - 1; i >= 0; i--) {
        const f = fading[i]!;
        f.age += dt;
        const p = f.age / f.max;
        if (p >= 1) {
          f.g.destroy();
          fading.splice(i, 1);
        } else {
          f.g.scale.set(1 + p * f.grow);
          f.g.alpha = (1 - p) * 0.6;
        }
      }
    },
    destroy() {
      layer.destroy({ children: true });
    },
  };
};
