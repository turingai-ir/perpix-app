import { useEffect, useRef, type FC } from "react";
import { Application, BlurFilter, Container, Graphics } from "pixi.js";

interface Particle {
  graphic: Graphics;
  baseX: number;
  baseY: number;
  speed: number;
  phase: number;
  amp: number;
}

/**
 * Lightweight GPU-accelerated PixiJS loader: breathing aurora orbs, dual orbital rings,
 * and drifting micro-particles while the initial route and session settle.
 */
export const PixiBootLoader: FC<{ disabled?: boolean }> = ({
  disabled = false,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || disabled) return;

    let cancelled = false;
    let initialized = false;
    const app = new Application();

    void app
      .init({
        backgroundAlpha: 0,
        antialias: true,
        resizeTo: host,
        powerPreference: "low-power",
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      })
      .then(() => {
        if (cancelled) {
          app.destroy(true, { children: true });
          return;
        }
        initialized = true;
        app.canvas.style.display = "block";
        app.canvas.style.width = "100%";
        app.canvas.style.height = "100%";
        host.appendChild(app.canvas);

        // Soft glowing aurora orbs
        const glowLayer = new Container();
        glowLayer.filters = [new BlurFilter({ strength: 42, quality: 2 })];
        const orbViolet = new Graphics()
          .circle(0, 0, 120)
          .fill({ color: 0x8b5cf6, alpha: 0.34 });
        const orbCyan = new Graphics()
          .circle(0, 0, 105)
          .fill({ color: 0x06b6d4, alpha: 0.28 });
        const orbRose = new Graphics()
          .circle(0, 0, 90)
          .fill({ color: 0xec4899, alpha: 0.2 });
        glowLayer.addChild(orbViolet, orbCyan, orbRose);
        app.stage.addChild(glowLayer);

        // Crisp orbital rings in the center
        const ringOuter = new Graphics()
          .arc(0, 0, 56, 0, Math.PI * 1.35)
          .stroke({ color: 0xa78bfa, width: 2.5, cap: "round", alpha: 0.9 });
        const ringInner = new Graphics()
          .arc(0, 0, 40, Math.PI * 0.4, Math.PI * 1.65)
          .stroke({ color: 0x22d3ee, width: 2, cap: "round", alpha: 0.85 });
        const coreDot = new Graphics()
          .circle(0, 0, 7)
          .fill({ color: 0xf8fafc, alpha: 0.95 });
        app.stage.addChild(ringOuter, ringInner, coreDot);

        // Floating micro-particles
        const particles: Particle[] = Array.from({ length: 24 }, (_, i) => {
          const g = new Graphics()
            .circle(0, 0, 1.5 + (i % 3) * 0.7)
            .fill({ color: i % 2 === 0 ? 0xc4b5fd : 0x67e8f9, alpha: 0.65 });
          app.stage.addChild(g);
          return {
            graphic: g,
            baseX: (Math.sin(i * 12.9898) * 0.5 + 0.5) * 2 - 1,
            baseY: (Math.cos(i * 78.233) * 0.5 + 0.5) * 2 - 1,
            speed: 0.5 + (i % 5) * 0.18,
            phase: i * 0.8,
            amp: 14 + (i % 4) * 8,
          };
        });

        let elapsed = 0;
        app.ticker.add((ticker) => {
          elapsed += ticker.deltaMS / 1000;
          const cx = app.screen.width / 2;
          const cy = app.screen.height / 2;

          orbViolet.position.set(
            cx + Math.cos(elapsed * 0.9) * 52,
            cy + Math.sin(elapsed * 0.7) * 34,
          );
          orbCyan.position.set(
            cx - Math.cos(elapsed * 0.8) * 58,
            cy - Math.sin(elapsed * 0.6) * 38,
          );
          orbRose.position.set(
            cx + Math.sin(elapsed * 0.5) * 30,
            cy + Math.cos(elapsed * 0.85) * 44,
          );

          ringOuter.position.set(cx, cy);
          ringOuter.rotation = elapsed * 2.2;
          ringInner.position.set(cx, cy);
          ringInner.rotation = -elapsed * 3.1;
          coreDot.position.set(cx, cy);
          coreDot.scale.set(1 + Math.sin(elapsed * 4) * 0.14);

          const spreadX = Math.min(app.screen.width * 0.36, 220);
          const spreadY = Math.min(app.screen.height * 0.28, 180);
          for (const p of particles) {
            p.graphic.position.set(
              cx +
                p.baseX * spreadX +
                Math.sin(elapsed * p.speed + p.phase) * p.amp,
              cy +
                p.baseY * spreadY +
                Math.cos(elapsed * p.speed * 0.8 + p.phase) * p.amp,
            );
            p.graphic.alpha =
              0.25 + 0.5 * (0.5 + 0.5 * Math.sin(elapsed * 2 + p.phase));
          }
        });
      });

    return () => {
      cancelled = true;
      if (initialized) {
        app.destroy(true, { children: true });
      }
    };
  }, [disabled]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    />
  );
};
