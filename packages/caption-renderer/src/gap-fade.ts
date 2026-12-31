type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** The edges of a gap and how far the text fades out next to it, in the frame's pixels. */
export interface GapEdges {
  left: number;
  right: number;
  fade: number;
}

/** The two strips next to a gap where the text fades, each from fully drawn (`clear`) to gone at the gap's edge (`gone`). */
export const fadeStrips = ({ left, right, fade }: GapEdges) =>
  fade > 0
    ? [
        { clear: left - fade, gone: left },
        { clear: right + fade, gone: right },
      ]
    : [];

/** Erases the text next to a gap softly: the words nearest the subject fade out, which gives the picture depth. */
export const fadeAroundGap = (ctx: Ctx, edges: GapEdges, height: number) => {
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  for (const { clear, gone } of fadeStrips(edges)) {
    const gradient = ctx.createLinearGradient(clear, 0, gone, 0);
    gradient.addColorStop(0, "rgba(0,0,0,0)");
    gradient.addColorStop(1, "rgba(0,0,0,1)");
    ctx.fillStyle = gradient;
    const from = Math.min(clear, gone);
    ctx.fillRect(from, 0, Math.abs(gone - clear), height);
  }
  ctx.restore();
};
