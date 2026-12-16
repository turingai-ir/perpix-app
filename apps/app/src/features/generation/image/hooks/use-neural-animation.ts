import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

import {
  neuralEdges,
  neuralNodes,
  pulseEdges,
} from "../components/neural-network-model";

const getNodeColor = (index: number) => {
  if (index % 6 === 0) return 0xff9d5c;
  if (index % 3 === 0) return 0x61dcff;
  return 0xa96cff;
};

/**
 * Renders and animates the neural network background on a GPU-backed PixiJS v8 canvas.
 */
export function useNeuralAnimation(
  hostRef: RefObject<HTMLElement | null>,
  width: number,
  height: number,
  active: boolean,
  reducedMotion: boolean | null,
) {
  const elapsedRef = useRef(0);
  const activeRef = useRef(active && !reducedMotion);
  useLayoutEffect(() => {
    activeRef.current = active && !reducedMotion;
  }, [active, reducedMotion]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !width || !height) return;

    // A new canvas each run: `app.destroy` loses the canvas's WebGL context, and PixiJS loops forever
    // when it is initialised on a lost one.
    const canvas = document.createElement("canvas");
    canvas.className = "pointer-events-none block size-full";
    host.append(canvas);

    let cancelled = false;
    let rafId = 0;
    let disposePixi: (() => void) | null = null;

    void import("pixi.js")
      .then(async ({ Application, Graphics }) => {
        if (cancelled) return;
        const app = new Application();
        await app.init({
          canvas,
          width,
          height,
          preference: "webgl",
          autoStart: false,
          antialias: true,
          resolution: Math.min(window.devicePixelRatio || 1, 2),
          backgroundAlpha: 0,
        });
        if (cancelled) {
          app.destroy(false, { children: true });
          return;
        }

        const linksGfx = new Graphics();
        app.stage.addChild(linksGfx);

        const nodeGraphics = neuralNodes.map((node, index) => {
          const g = new Graphics();
          const r = 1.5 + node.depth * 2.8;
          g.circle(0, 0, r * 2.2).fill({
            color: getNodeColor(index),
            alpha: 0.2,
          });
          g.circle(0, 0, r).fill({ color: getNodeColor(index), alpha: 1 });
          g.position.set(node.x * width, node.y * height);
          app.stage.addChild(g);
          return g;
        });

        const pulseGraphics = pulseEdges.map(() => {
          const g = new Graphics();
          g.circle(0, 0, 7).fill({ color: 0x54d8ff, alpha: 0.28 });
          g.circle(0, 0, 3.2).fill({ color: 0xdff9ff, alpha: 1 });
          app.stage.addChild(g);
          return g;
        });

        const drawFrame = (time: number) => {
          linksGfx.clear();
          neuralEdges.forEach((edge, index) => {
            const from = neuralNodes[edge.from];
            const to = neuralNodes[edge.to];
            const x1 = from.x * width;
            const y1 = from.y * height;
            const x2 = to.x * width;
            const y2 = to.y * height;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy);
            if (len <= 0) return;

            const dash = 2;
            const gap = 9;
            const step = dash + gap;
            const offset = (time * (0.012 + (index % 4) * 0.002)) % step;
            const ux = dx / len;
            const uy = dy / len;
            for (let d = -offset; d < len; d += step) {
              const start = Math.max(0, d);
              const end = Math.min(len, d + dash);
              if (end <= start) continue;
              linksGfx.moveTo(x1 + ux * start, y1 + uy * start);
              linksGfx.lineTo(x1 + ux * end, y1 + uy * end);
            }
            linksGfx.stroke({
              color: index % 5 === 0 ? 0x38c9ff : 0x8c4de8,
              width: 0.45 + from.depth,
              alpha: 0.08 + Math.min(from.depth, to.depth) * 0.22,
            });
          });

          nodeGraphics.forEach((g, index) => {
            const pulse = 0.72 + Math.sin(time * 0.0015 + index * 1.7) * 0.28;
            g.alpha = pulse;
            g.scale.set(pulse);
          });

          pulseGraphics.forEach((g, index) => {
            const edge = pulseEdges[index];
            const from = neuralNodes[edge.from];
            const to = neuralNodes[edge.to];
            const progress = (time * 0.00012 + index * 0.23) % 1;
            g.position.set(
              (from.x + (to.x - from.x) * progress) * width,
              (from.y + (to.y - from.y) * progress) * height,
            );
          });

          app.renderer.render(app.stage);
        };

        let lastNow = performance.now();
        drawFrame(elapsedRef.current);

        const tick = (now: number) => {
          const dt = Math.min(now - lastNow, 100);
          lastNow = now;
          if (activeRef.current) {
            elapsedRef.current += dt;
            drawFrame(elapsedRef.current);
          }
          rafId = requestAnimationFrame(tick);
        };
        if (!reducedMotion) {
          rafId = requestAnimationFrame(tick);
        }

        disposePixi = () => {
          cancelAnimationFrame(rafId);
          app.destroy(false, { children: true });
        };
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      disposePixi?.();
      canvas.remove();
    };
  }, [hostRef, width, height, reducedMotion]);
}
