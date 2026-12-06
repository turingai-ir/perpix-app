import { useEffect, useRef } from "react";

import type { Animation } from "../model/animation/animation";
import { poseAt } from "../model/animation/pose";

const WIDTH = 72;
const HEIGHT = 48;
/** One loop: the effect, a rest to see where it lands, and a blank beat before it starts again. */
const LOOP = 1.8;
const EFFECT = 0.6;

interface AnimationPreviewProps {
  /** Which end the preview shows: an entrance plays at the start of the loop, an exit at its end. */
  end: "in" | "out";
  preset: NonNullable<Animation["in"]>["preset"] | null;
  /** Colours of the card, read from the theme by the panel. */
  color: string;
}

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A small looping picture of an animation, drawn with the same pose the canvas and the export use, so what is
 * seen here is what the design does. With reduced motion it holds still, halfway through.
 */
export function AnimationPreview({
  end,
  preset,
  color,
}: AnimationPreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = WIDTH * ratio;
    canvas.height = HEIGHT * ratio;
    const box = { width: 28, height: 20 };
    const effect = preset
      ? { preset, duration: EFFECT, ease: "easeOut" as const }
      : undefined;
    const object = {
      start: 0.2,
      duration: LOOP - 0.4,
      ...box,
      animation: end === "in" ? { in: effect } : { out: effect },
    };

    const draw = (time: number) => {
      const pose = poseAt(object, time);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, WIDTH, HEIGHT);
      // Outside its clip the object is not on the canvas at all.
      if (time < object.start || time > object.start + object.duration) return;
      context.globalAlpha = pose.opacity;
      context.translate(WIDTH / 2 + pose.dx, HEIGHT / 2 + pose.dy);
      context.scale(pose.scale, pose.scale);
      context.fillStyle = color;
      context.beginPath();
      context.roundRect(
        -box.width / 2,
        -box.height / 2,
        box.width,
        box.height,
        5,
      );
      context.fill();
      context.globalAlpha = 1;
    };

    if (reducedMotion() || !preset) {
      draw(end === "in" ? object.start + EFFECT / 2 : object.start + 0.5);
      return;
    }
    let frame = 0;
    const begun = performance.now();
    const tick = (now: number) => {
      draw(((now - begun) / 1000) % LOOP);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [end, preset, color]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none"
      style={{ width: WIDTH, height: HEIGHT }}
    />
  );
}
