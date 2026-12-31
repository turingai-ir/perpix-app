import type { Application, Container, Graphics } from "pixi.js";

/** Pointer state shared by every scene, fed by one listener on `window`. */
export interface FxPointer {
  x: number;
  y: number;
  down: boolean;
  /** True for the frame in which a press happened. */
  pressed: boolean;
  /** Viewport px per ms of the latest move, smoothed. */
  speed: number;
}

export interface FxHost {
  app: Application;
  stage: Container;
  Container: typeof Container;
  Graphics: typeof Graphics;
  pointer: FxPointer;
  width: () => number;
  height: () => number;
}

export interface FxScene {
  update: (dt: number) => void;
  destroy: () => void;
}

export type FxSceneFactory = (host: FxHost) => FxScene;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** One shared WebGL layer for the whole app; off in the lite tier and for reduced motion. */
export const isFxEnabled = (): boolean =>
  typeof window !== "undefined" &&
  !window.matchMedia(REDUCED_MOTION).matches &&
  document.documentElement.dataset.fx !== "lite";

interface Engine {
  host: FxHost;
  scenes: Set<FxScene>;
  teardown: () => void;
}

let engine: Engine | null = null;
let booting: Promise<Engine | null> | null = null;
let refs = 0;

const setState = (state: "off" | "running" | "paused") => {
  document.documentElement.dataset.fxState = state;
};

const boot = async (): Promise<Engine | null> => {
  const { Application, Container, Graphics } = await import("pixi.js");
  const mount = document.createElement("div");
  mount.setAttribute("aria-hidden", "true");
  mount.dataset.fxLayer = "";
  mount.className = "pointer-events-none fixed inset-0 -z-[5]";
  document.body.prepend(mount);

  const app = new Application();
  await app.init({
    resizeTo: window,
    backgroundAlpha: 0,
    antialias: false,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    powerPreference: "low-power",
  });
  app.canvas.style.display = "block";
  mount.appendChild(app.canvas);

  const pointer: FxPointer = {
    x: -9999,
    y: -9999,
    down: false,
    pressed: false,
    speed: 0,
  };
  let lastT = 0;
  const onMove = (event: PointerEvent) => {
    const now = performance.now();
    const dist = Math.hypot(
      event.clientX - pointer.x,
      event.clientY - pointer.y,
    );
    const instant = dist / Math.max(now - lastT, 1);
    pointer.speed = pointer.speed * 0.7 + Math.min(instant, 4) * 0.3;
    lastT = now;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  };
  const onDown = (event: PointerEvent) => {
    onMove(event);
    pointer.down = true;
    pointer.pressed = true;
  };
  const onUp = () => {
    pointer.down = false;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("pointercancel", onUp, { passive: true });

  const scenes = new Set<FxScene>();
  const host: FxHost = {
    app,
    stage: app.stage,
    Container,
    Graphics,
    pointer,
    width: () => app.screen.width,
    height: () => app.screen.height,
  };

  app.ticker.add((ticker) => {
    const dt = Math.min(ticker.deltaTime, 2);
    for (const scene of scenes) scene.update(dt);
    pointer.pressed = false;
    pointer.speed *= 0.92;
  });

  const onVisibility = () => {
    if (document.hidden) {
      app.ticker.stop();
      setState("paused");
    } else {
      app.ticker.start();
      setState("running");
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  const onContextLost = (event: Event) => event.preventDefault();
  app.canvas.addEventListener("webglcontextlost", onContextLost);

  if (import.meta.env.DEV) {
    // Tests read scene state instead of pixels (WebGL pixel checks are brittle).
    Object.defineProperty(window, "__fx", {
      configurable: true,
      get: () => ({
        scenes: scenes.size,
        stageChildren: app.stage.children.length,
        renderer: app.renderer.name,
        /** Draws a frame and reports how many canvas pixels are not transparent. */
        paintedPixels: () => {
          app.render();
          const probe = document.createElement("canvas");
          probe.width = app.canvas.width;
          probe.height = app.canvas.height;
          const ctx = probe.getContext("2d");
          if (!ctx) return -1;
          ctx.drawImage(app.canvas, 0, 0);
          const data = ctx.getImageData(0, 0, probe.width, probe.height).data;
          let count = 0;
          for (let i = 3; i < data.length; i += 4) if (data[i]! > 0) count += 1;
          return count;
        },
      }),
    });
  }

  setState("running");
  return {
    host,
    scenes,
    teardown: () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("visibilitychange", onVisibility);
      app.canvas.removeEventListener("webglcontextlost", onContextLost);
      app.destroy(true, { children: true });
      mount.remove();
      setState("off");
    },
  };
};

/**
 * Adds a scene to the shared layer, creating the Pixi application on first use and destroying
 * it when the last scene leaves. Returns a disposer; safe to call under StrictMode.
 */
export const mountFxScene = (factory: FxSceneFactory): (() => void) => {
  if (!isFxEnabled()) return () => {};
  refs += 1;
  let scene: FxScene | null = null;
  let disposed = false;

  const ready = engine
    ? Promise.resolve(engine)
    : (booting ??= boot().catch(() => null));

  void ready.then((instance) => {
    if (!instance) return;
    engine = instance;
    if (disposed) {
      if (refs === 0) {
        instance.teardown();
        engine = null;
        booting = null;
      }
      return;
    }
    scene = factory(instance.host);
    instance.scenes.add(scene);
  });

  return () => {
    disposed = true;
    refs -= 1;
    if (scene && engine) {
      engine.scenes.delete(scene);
      scene.destroy();
    }
    if (refs === 0 && engine) {
      engine.teardown();
      engine = null;
      booting = null;
    }
  };
};
