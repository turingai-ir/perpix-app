import type Konva from "konva";

import {
  BAR_HEIGHT,
  BAR_TEXT,
  CLIP_OUTLINE,
  HANDLE_COLOR,
} from "../model/timeline-style";

/** A rounded bar's outline, its corners rounder than a short bar is wide. */
const barPath = (context: Konva.Context, width: number) => {
  const r = Math.min(8, width / 2, BAR_HEIGHT / 2);
  context.beginPath();
  context.moveTo(r, 0);
  context.lineTo(width - r, 0);
  context.arc(width - r, r, r, -Math.PI / 2, 0);
  context.lineTo(width, BAR_HEIGHT - r);
  context.arc(width - r, BAR_HEIGHT - r, r, 0, Math.PI / 2);
  context.lineTo(r, BAR_HEIGHT);
  context.arc(r, BAR_HEIGHT - r, r, Math.PI / 2, Math.PI);
  context.lineTo(0, r);
  context.arc(r, r, r, Math.PI, (3 * Math.PI) / 2);
  context.closePath();
};

interface ClipPaint {
  width: number;
  color: string;
  selected: boolean;
  handle: number;
  label: string;
  fontFamily: string;
  /** Frames of the video to show along the bar, already laid out from its left edge. */
  filmstrip?: { image: CanvasImageSource; x: number; width: number }[];
}

/**
 * A clip's bar in one go: its colour (or a video's frames), its label, and, when selected, an outline and the
 * grips at both ends. One shape rather than a dozen nodes keeps a long timeline quick.
 */
export function paintClip(context: Konva.Context, paint: ClipPaint) {
  const { width, color, selected, handle, label, fontFamily, filmstrip } =
    paint;
  context.save();
  barPath(context, width);
  context.setAttr("fillStyle", color);
  context.fill();
  if (filmstrip?.length) {
    context.clip();
    for (const frame of filmstrip) {
      context.drawImage(frame.image, frame.x, 0, frame.width, BAR_HEIGHT);
    }
    // A shade under the label, so it reads over any picture.
    context.setAttr("fillStyle", "rgba(0,0,0,0.35)");
    context.fillRect(0, 0, width, BAR_HEIGHT);
  }
  context.restore();

  context.save();
  context.beginPath();
  const inset = selected ? handle : 8;
  context.rect(inset, 0, Math.max(0, width - 2 * inset), BAR_HEIGHT);
  context.clip();
  context.setAttr("fillStyle", BAR_TEXT);
  context.setAttr("font", `500 12px ${fontFamily}`);
  context.setAttr("textBaseline", "middle");
  context.fillText(label, inset, BAR_HEIGHT / 2);
  context.restore();

  if (!selected) return;
  barPath(context, width);
  context.setAttr("strokeStyle", CLIP_OUTLINE);
  context.setAttr("lineWidth", 2);
  context.stroke();
  context.setAttr("fillStyle", HANDLE_COLOR);
  const grip = Math.min(3, handle / 3);
  for (const x of [handle / 2, width - handle / 2]) {
    context.fillRect(x - grip / 2, BAR_HEIGHT / 2 - 8, grip, 16);
  }
}
