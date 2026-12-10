import { useEffect, useRef, type RefObject } from "react";
import { Application, Graphics, Sprite, Texture } from "pixi.js";

interface NebulaCloud {
  sprite: Sprite;
  baseX: number;
  baseY: number;
  depth: number;
  scaleX: number;
  scaleY: number;
  rotation: number;
  ampX: number;
  ampY: number;
  speed: number;
  phase: number;
}

interface StarMote {
  sprite: Sprite;
  x: number;
  y: number;
  z: number;
  speedZ: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
}

interface DiamondGlint {
  graphic: Graphics;
  x: number;
  y: number;
  depth: number;
  size: number;
  phase: number;
  speed: number;
  color: number;
}

interface OrbitalRing3D {
  graphic: Graphics;
  cx: number;
  cy: number;
  depth: number;
  rx: number;
  ry: number;
  tilt: number;
  rotSpeed: number;
  color: number;
  alpha: number;
}

interface TapRipple {
  graphic: Graphics;
  age: number;
  maxAge: number;
}

const NEBULA_SPECS = [
  {
    color: "#a855f7",
    sx: 3.4,
    sy: 1.55,
    rot: -0.35,
    x: 0.72,
    y: 0.16,
    alpha: 0.44,
    depth: 0.35,
  },
  {
    color: "#22d3ee",
    sx: 3.2,
    sy: 1.45,
    rot: 0.42,
    x: 0.22,
    y: 0.26,
    alpha: 0.4,
    depth: 0.5,
  },
  {
    color: "#6366f1",
    sx: 3.6,
    sy: 1.65,
    rot: -0.2,
    x: 0.5,
    y: 0.5,
    alpha: 0.36,
    depth: 0.65,
  },
  {
    color: "#e879f9",
    sx: 2.8,
    sy: 1.3,
    rot: 0.28,
    x: 0.78,
    y: 0.72,
    alpha: 0.34,
    depth: 0.75,
  },
  {
    color: "#38bdf8",
    sx: 3.0,
    sy: 1.35,
    rot: -0.45,
    x: 0.18,
    y: 0.82,
    alpha: 0.36,
    depth: 0.6,
  },
] as const;

const STAR_COLORS = [
  "#f5f3ff",
  "#c4b5fd",
  "#67e8f9",
  "#f0abfc",
  "#93c5fd",
] as const;

function createSoftGlowTexture(hex: string, size: number): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, `${hex}ff`);
    gradient.addColorStop(0.3, `${hex}bb`);
    gradient.addColorStop(0.62, `${hex}44`);
    gradient.addColorStop(1, `${hex}00`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return Texture.from(canvas);
}

interface DashboardPixiStageProps {
  hostRef: RefObject<HTMLElement | null>;
}

/**
 * Rich, luminous 3D PixiJS v8 fantasy stage: bright overlapping aurora nebula,
 * multi-layered silk light ribbons, tilted 3D orbital rings, diamond star glints,
 * Z-projected starlight, and pointer-following spotlight for vivid Liquid Glass.
 */
export function DashboardPixiStage({ hostRef }: DashboardPixiStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    const host = hostRef.current;
    if (!mount || !host) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isLite = Boolean(host.closest("[data-fx='lite']"));

    let disposed = false;
    let app: Application | null = null;
    const textures: Texture[] = [];

    const init = async () => {
      const instance = new Application();
      await instance.init({
        resizeTo: mount,
        backgroundAlpha: 0,
        antialias: !isLite,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, isLite ? 1 : 1.5),
      });
      if (disposed) {
        instance.destroy(true);
        return;
      }
      app = instance;
      mount.appendChild(instance.canvas);
      instance.canvas.style.width = "100%";
      instance.canvas.style.height = "100%";
      instance.canvas.style.display = "block";

      const width = Math.max(mount.clientWidth, 320);
      const height = Math.max(mount.clientHeight, 480);

      // 1. Bright overlapping volumetric nebula clouds
      const clouds: NebulaCloud[] = [];
      const cloudLimit = isLite ? 3 : NEBULA_SPECS.length;
      for (let i = 0; i < cloudLimit; i++) {
        const spec = NEBULA_SPECS[i]!;
        const tex = createSoftGlowTexture(spec.color, 256);
        textures.push(tex);
        const sprite = new Sprite(tex);
        sprite.anchor.set(0.5);
        sprite.blendMode = "add";
        sprite.alpha = spec.alpha;
        sprite.rotation = spec.rot;
        sprite.scale.set(spec.sx, spec.sy);
        sprite.position.set(width * spec.x, height * spec.y);
        instance.stage.addChild(sprite);
        clouds.push({
          sprite,
          baseX: spec.x,
          baseY: spec.y,
          depth: spec.depth,
          scaleX: spec.sx,
          scaleY: spec.sy,
          rotation: spec.rot,
          ampX: 0.08 + i * 0.015,
          ampY: 0.06 + i * 0.012,
          speed: 0.34 + i * 0.06,
          phase: i * 1.4,
        });
      }

      // 2. Tilted 3D orbital energy rings
      const rings: OrbitalRing3D[] = isLite
        ? []
        : [
            {
              graphic: new Graphics(),
              cx: 0.18,
              cy: 0.24,
              depth: 0.75,
              rx: 135,
              ry: 46,
              tilt: -0.32,
              rotSpeed: 0.25,
              color: 0x38bdf8,
              alpha: 0.24,
            },
            {
              graphic: new Graphics(),
              cx: 0.82,
              cy: 0.38,
              depth: 0.9,
              rx: 160,
              ry: 52,
              tilt: 0.28,
              rotSpeed: -0.2,
              color: 0xe879f9,
              alpha: 0.22,
            },
            {
              graphic: new Graphics(),
              cx: 0.45,
              cy: 0.78,
              depth: 0.65,
              rx: 185,
              ry: 58,
              tilt: -0.18,
              rotSpeed: 0.18,
              color: 0xa855f7,
              alpha: 0.2,
            },
          ];
      for (const ring of rings) {
        ring.graphic.blendMode = "add";
        instance.stage.addChild(ring.graphic);
      }

      // 3. Flowing 3D aurora silk ribbons (double-pass glow + core)
      const ribbonGraphic = new Graphics();
      ribbonGraphic.blendMode = "add";
      instance.stage.addChild(ribbonGraphic);

      // 4. Bright pointer-following interactive spotlight
      const spotTex = createSoftGlowTexture("#c084fc", 256);
      textures.push(spotTex);
      const spotlight = new Sprite(spotTex);
      spotlight.anchor.set(0.5);
      spotlight.blendMode = "add";
      spotlight.alpha = isLite ? 0 : 0.36;
      spotlight.scale.set(2.2, 1.7);
      let targetX = width * 0.5;
      let targetY = height * 0.25;
      let camX = 0;
      let camY = 0;
      let targetCamX = 0;
      let targetCamY = 0;
      spotlight.position.set(targetX, targetY);
      instance.stage.addChild(spotlight);

      // 5. Z-projected 3D starlight field
      const stars: StarMote[] = [];
      const starCount = reducedMotion ? 0 : isLite ? 24 : 72;
      for (let i = 0; i < starCount; i++) {
        const tex = createSoftGlowTexture(
          STAR_COLORS[i % STAR_COLORS.length]!,
          32,
        );
        textures.push(tex);
        const sprite = new Sprite(tex);
        sprite.anchor.set(0.5);
        sprite.blendMode = "add";
        instance.stage.addChild(sprite);
        stars.push({
          sprite,
          x: (Math.random() - 0.5) * 2.1,
          y: (Math.random() - 0.5) * 2.1,
          z: 0.2 + Math.random() * 1.5,
          speedZ: 0.0022 + Math.random() * 0.0032,
          alpha: 0.45 + Math.random() * 0.55,
          twinkleSpeed: 2.0 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // 6. Fantasy 4-point diamond star glints
      const glints: DiamondGlint[] = [];
      const glintCount = reducedMotion ? 0 : isLite ? 4 : 10;
      for (let i = 0; i < glintCount; i++) {
        const graphic = new Graphics();
        graphic.blendMode = "add";
        instance.stage.addChild(graphic);
        glints.push({
          graphic,
          x: 0.08 + Math.random() * 0.84,
          y: 0.08 + Math.random() * 0.84,
          depth: 0.4 + Math.random() * 0.6,
          size: 7 + Math.random() * 7,
          phase: Math.random() * Math.PI * 2,
          speed: 1.4 + Math.random() * 1.6,
          color: i % 2 === 0 ? 0x67e8f9 : 0xf0abfc,
        });
      }

      const drawFrame = (time: number, dt: number) => {
        const w = Math.max(mount.clientWidth, 320);
        const h = Math.max(mount.clientHeight, 480);

        camX += (targetCamX - camX) * 0.055 * dt;
        camY += (targetCamY - camY) * 0.055 * dt;

        // Nebula clouds
        for (const cloud of clouds) {
          const cx =
            w *
              (cloud.baseX +
                Math.sin(time * cloud.speed + cloud.phase) * cloud.ampX) -
            camX * 30 * cloud.depth;
          const cy =
            h *
              (cloud.baseY +
                Math.cos(time * cloud.speed * 0.85 + cloud.phase) *
                  cloud.ampY) -
            camY * 24 * cloud.depth;
          cloud.sprite.position.set(cx, cy);
          cloud.sprite.rotation =
            cloud.rotation + Math.sin(time * 0.35 + cloud.phase) * 0.1;
          const breathe = 1 + Math.sin(time * 0.55 + cloud.phase) * 0.1;
          cloud.sprite.scale.set(
            cloud.scaleX * breathe,
            cloud.scaleY * breathe,
          );
        }

        // 3D Orbital rings
        for (const ring of rings) {
          const g = ring.graphic;
          g.clear();
          const rxPos = w * ring.cx - camX * 40 * ring.depth;
          const ryPos = h * ring.cy - camY * 32 * ring.depth;
          g.position.set(rxPos, ryPos);
          g.rotation = ring.tilt + Math.sin(time * ring.rotSpeed) * 0.18;
          const pulse = 1 + Math.sin(time * 0.7 + ring.cx * 4) * 0.06;
          g.ellipse(0, 0, ring.rx * pulse, ring.ry * pulse).stroke({
            color: ring.color,
            width: 8,
            alpha: ring.alpha * 0.25,
          });
          g.ellipse(0, 0, ring.rx * pulse, ring.ry * pulse).stroke({
            color: ring.color,
            width: 1.5,
            alpha: ring.alpha,
          });
        }

        // Flowing 3D aurora ribbons
        ribbonGraphic.clear();
        const ribbonSpecs = isLite
          ? [{ yRatio: 0.26, color: 0x22d3ee, alpha: 0.16, depth: 0.5 }]
          : [
              { yRatio: 0.18, color: 0x22d3ee, alpha: 0.2, depth: 0.45 },
              { yRatio: 0.38, color: 0xa855f7, alpha: 0.18, depth: 0.65 },
              { yRatio: 0.58, color: 0xe879f9, alpha: 0.16, depth: 0.8 },
              { yRatio: 0.78, color: 0x60a5fa, alpha: 0.16, depth: 0.95 },
            ];

        for (let r = 0; r < ribbonSpecs.length; r++) {
          const spec = ribbonSpecs[r]!;
          const baseY = h * spec.yRatio - camY * 22 * spec.depth;
          const steps = 16;
          const pts: Array<{ x: number; y: number }> = [];
          for (let s = 0; s <= steps; s++) {
            const p = s / steps;
            const px = p * w;
            const wave =
              Math.sin(p * Math.PI * 2.4 + time * 0.85 + r * 1.6) * 36 +
              Math.cos(p * Math.PI * 3.8 - time * 0.6 + r) * 18;
            const py = baseY + wave - camX * 16 * p * spec.depth;
            pts.push({ x: px, y: py });
          }
          // Soft outer halo stroke
          for (let s = 0; s < pts.length; s++) {
            const pt = pts[s]!;
            if (s === 0) ribbonGraphic.moveTo(pt.x, pt.y);
            else ribbonGraphic.lineTo(pt.x, pt.y);
          }
          ribbonGraphic.stroke({
            color: spec.color,
            width: 10,
            alpha: spec.alpha * 0.28,
          });
          // Crisp bright core stroke
          for (let s = 0; s < pts.length; s++) {
            const pt = pts[s]!;
            if (s === 0) ribbonGraphic.moveTo(pt.x, pt.y);
            else ribbonGraphic.lineTo(pt.x, pt.y);
          }
          ribbonGraphic.stroke({
            color: spec.color,
            width: 2,
            alpha: spec.alpha,
          });
        }

        // Pointer spotlight
        spotlight.x += (targetX - spotlight.x) * 0.065 * dt;
        spotlight.y += (targetY - spotlight.y) * 0.065 * dt;

        // 3D Z-projected starlight
        for (const s of stars) {
          s.z -= s.speedZ * dt;
          if (s.z <= 0.14) {
            s.z = 1.65;
            s.x = (Math.random() - 0.5) * 2.1;
            s.y = (Math.random() - 0.5) * 2.1;
          }
          const invZ = 1 / s.z;
          const sx = w * 0.5 + s.x * w * 0.45 * invZ - camX * 42 * invZ;
          const sy = h * 0.45 + s.y * h * 0.45 * invZ - camY * 32 * invZ;
          s.sprite.position.set(sx, sy);
          s.sprite.scale.set(Math.min(1.05, 0.18 * invZ));
          const fadeIn = Math.min(1, (1.65 - s.z) * 2.5);
          const fadeOut = Math.min(1, (s.z - 0.14) * 3);
          const twinkle =
            0.65 + Math.sin(time * s.twinkleSpeed + s.phase) * 0.35;
          s.sprite.alpha = s.alpha * fadeIn * fadeOut * twinkle;
        }

        // 4-point diamond star glints
        for (const gl of glints) {
          const g = gl.graphic;
          g.clear();
          const gx = w * gl.x - camX * 34 * gl.depth;
          const gy = h * gl.y - camY * 26 * gl.depth;
          const pulse = Math.max(
            0.15,
            0.55 + Math.sin(time * gl.speed + gl.phase) * 0.45,
          );
          const r = gl.size * pulse;
          g.position.set(gx, gy);
          g.rotation = time * 0.4 + gl.phase;
          g.moveTo(0, -r)
            .lineTo(r * 0.22, -r * 0.22)
            .lineTo(r, 0)
            .lineTo(r * 0.22, r * 0.22)
            .lineTo(0, r)
            .lineTo(-r * 0.22, r * 0.22)
            .lineTo(-r, 0)
            .lineTo(-r * 0.22, -r * 0.22)
            .closePath()
            .fill({ color: gl.color, alpha: 0.75 * pulse });
        }
      };

      if (reducedMotion) {
        drawFrame(0, 1);
        instance.render();
        instance.ticker.stop();
        return;
      }

      const ripples: TapRipple[] = [];
      const spawnRipple = (clientX: number, clientY: number) => {
        if (!app || ripples.length > 6) return;
        const rect = mount.getBoundingClientRect();
        const rx = clientX - rect.left;
        const ry = clientY - rect.top;
        const graphic = new Graphics()
          .circle(0, 0, 14)
          .stroke({ color: 0xe879f9, width: 2, alpha: 0.65 })
          .circle(0, 0, 8)
          .stroke({ color: 0x38bdf8, width: 1.5, alpha: 0.55 });
        graphic.blendMode = "add";
        graphic.position.set(rx, ry);
        instance.stage.addChild(graphic);
        ripples.push({ graphic, age: 0, maxAge: 46 });
      };

      const onPointerMove = (event: PointerEvent) => {
        const rect = mount.getBoundingClientRect();
        const relX = event.clientX - rect.left;
        const relY = event.clientY - rect.top;
        targetX = relX;
        targetY = relY;
        targetCamX = (relX / Math.max(rect.width, 1) - 0.5) * 2;
        targetCamY = (relY / Math.max(rect.height, 1) - 0.5) * 2;
      };

      const onPointerDown = (event: PointerEvent) => {
        onPointerMove(event);
        spawnRipple(event.clientX, event.clientY);
      };

      host.addEventListener("pointermove", onPointerMove, { passive: true });
      host.addEventListener("pointerdown", onPointerDown, { passive: true });

      const onVisibility = () => {
        if (!app) return;
        if (document.hidden) app.ticker.stop();
        else app.ticker.start();
      };
      document.addEventListener("visibilitychange", onVisibility);

      let time = 0;
      instance.ticker.add((ticker) => {
        const dt = Math.min(ticker.deltaTime, 2);
        time += dt * 0.016;
        drawFrame(time, dt);

        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i]!;
          r.age += dt;
          const progress = r.age / r.maxAge;
          if (progress >= 1) {
            r.graphic.destroy();
            ripples.splice(i, 1);
          } else {
            r.graphic.scale.set(1 + progress * 4.8);
            r.graphic.alpha = (1 - progress) * 0.6;
          }
        }
      });

      return () => {
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("visibilitychange", onVisibility);
      };
    };

    let cleanupListeners: (() => void) | undefined;
    void init()
      .then((fn) => {
        cleanupListeners = fn;
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanupListeners?.();
      for (const tex of textures) tex.destroy(true);
      app?.destroy(true);
      app = null;
    };
  }, [hostRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
