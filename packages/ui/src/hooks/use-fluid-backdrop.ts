import { useEffect, type RefObject } from "react";
import { FLUID_FRAGMENT, FLUID_VERTEX } from "@perpix/ui/lib/fluid-shader";

/** Phones draw at half resolution and 30 fps: the mesh is soft, so it costs a quarter of the fill rate. */
const QUALITY = {
  fine: { scale: 0.75, maxDpr: 1.5, frameMs: 0 },
  coarse: { scale: 0.5, maxDpr: 1, frameMs: 1000 / 30 },
} as const;

/** `<html data-fx="lite">` (set by the app) means no live backdrop: the still mesh is used instead. */
const isLiteTier = () => document.documentElement.dataset.fx === "lite";

interface Look {
  tint: [number, number, number];
  amount: number;
  dim: number;
}

/** The `--fluid-*` tokens as numbers. A colour comes in any CSS form, so a one-pixel canvas turns it into RGB. */
function readLook(host: HTMLElement): Look {
  const styles = getComputedStyle(host);
  const number = (name: string, fallback: number) => {
    const value = Number.parseFloat(styles.getPropertyValue(name));
    return Number.isFinite(value) ? value : fallback;
  };
  const none: Look = { tint: [1, 1, 1], amount: 0, dim: 1 };
  const pixel = document.createElement("canvas");
  pixel.width = 1;
  pixel.height = 1;
  const context = pixel.getContext("2d");
  const colour = styles.getPropertyValue("--fluid-tint").trim();
  if (!context || !colour || !CSS.supports("color", colour)) return none;
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [r = 255, g = 255, b = 255] = context.getImageData(0, 0, 1, 1).data;
  return {
    tint: [r / 255, g / 255, b / 255],
    amount: number("--fluid-tint-amount", 0),
    dim: number("--fluid-dim", 1),
  };
}

const ease = (from: number, to: number) => from + (to - from) * 0.07;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function buildProgram(gl: WebGLRenderingContext) {
  const vertex = compile(gl, gl.VERTEX_SHADER, FLUID_VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FLUID_FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/**
 * Draws the fluid mesh into `canvasRef`, sized to `hostRef`. It follows the pointer anywhere on the page, relative to the host, and the
 * nearest `.dark` ancestor, pauses off-screen or in a hidden tab, and draws one still frame under reduced
 * motion. Returns nothing; `onUnsupported` runs when WebGL or the shader is unavailable.
 */
export function useFluidBackdrop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  hostRef: RefObject<HTMLElement | null>,
  onUnsupported: () => void,
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    if (isLiteTier()) {
      onUnsupported();
      return;
    }
    const quality = window.matchMedia("(pointer: coarse)").matches
      ? QUALITY.coarse
      : QUALITY.fine;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "default",
    });
    const program = gl && buildProgram(gl);
    if (!gl || !program) {
      onUnsupported();
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const [
      uResolution,
      uTime,
      uMouse,
      uVelocity,
      uTheme,
      uTint,
      uTintAmount,
      uDim,
    ] = [
      "u_resolution",
      "u_time",
      "u_mouse",
      "u_velocity",
      "u_theme",
      "u_tint",
      "u_tint_amount",
      "u_dim",
    ].map(uniform);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isDark = () => host.closest(".dark") !== null;
    let theme = isDark() ? 0 : 1;
    let themeTarget = theme;
    let look = readLook(host);
    let lookTarget = look;
    let target = { x: 0.5, y: 0.5 };
    let current = { x: 0.5, y: 0.5 };
    let velocity = 0;
    let elapsed = 0;
    let last = performance.now();
    let frame = 0;
    let visible = true;

    const resize = () => {
      const dpr =
        Math.min(window.devicePixelRatio || 1, quality.maxDpr) * quality.scale;
      canvas.width = Math.max(1, Math.floor(host.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(host.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };

    const draw = () => {
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, current.x, current.y);
      gl.uniform1f(uVelocity, velocity);
      gl.uniform1f(uTheme, theme);
      gl.uniform3f(uTint, ...look.tint);
      gl.uniform1f(uTintAmount, look.amount);
      gl.uniform1f(uDim, look.dim);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    let lastDraw = 0;
    const tick = (now: number) => {
      if (now - lastDraw < quality.frameMs - 2) {
        frame = requestAnimationFrame(tick);
        return;
      }
      lastDraw = now;
      elapsed += Math.min((now - last) * 0.001, 0.05);
      last = now;
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      current = { x: current.x + dx * 0.065, y: current.y + dy * 0.065 };
      velocity += (Math.min(Math.hypot(dx, dy) * 8, 1.5) - velocity) * 0.1;
      theme = ease(theme, themeTarget);
      look = {
        tint: [
          ease(look.tint[0], lookTarget.tint[0]),
          ease(look.tint[1], lookTarget.tint[1]),
          ease(look.tint[2], lookTarget.tint[2]),
        ],
        amount: ease(look.amount, lookTarget.amount),
        dim: ease(look.dim, lookTarget.dim),
      };
      draw();
      frame = requestAnimationFrame(tick);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      if (motion.matches || !visible || document.hidden || isLiteTier()) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onPointer = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      target = {
        x: Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1),
        y: 1 - Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1),
      };
    };

    /** Class changes come from the whole page, so the costly part runs only when the theme or the plan changed. */
    const sync = (planChanged = false) => {
      const next = isDark() ? 0 : 1;
      if (next === themeTarget && !planChanged) return;
      themeTarget = next;
      lookTarget = readLook(host);
      if (motion.matches) {
        theme = themeTarget;
        look = lookTarget;
        draw();
      }
    };

    const sizes = new ResizeObserver(resize);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      run();
    });
    const themes = new MutationObserver(() => sync());
    // The scroll monitor can drop the page to the lite tier later; stop drawing at once.
    const tiers = new MutationObserver(() => {
      if (!isLiteTier()) return;
      cancelAnimationFrame(frame);
      visible = false;
      onUnsupported();
    });
    tiers.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-fx"],
    });
    sizes.observe(host);
    seen.observe(host);
    themes.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
      subtree: true,
    });
    // The plan's look sits on <html> alone.
    const looks = new MutationObserver(() => sync(true));
    looks.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-plan-kind", "data-plan-tier", "data-surface"],
    });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", run);
    motion.addEventListener("change", run);
    resize();
    run();

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      themes.disconnect();
      looks.disconnect();
      tiers.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", run);
      motion.removeEventListener("change", run);
    };
  }, [canvasRef, hostRef, onUnsupported]);
}
