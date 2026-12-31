import type { PictureSize } from "./use-picture-size";

/** The part of an upright picture a feed shows of it. */
const FEED_RATIO = 4 / 5;

/**
 * Thirds, the line the eyes sit well on, and what a feed cuts to. Drawn over the preview in the picture's own
 * measures, so they fit it however it is letterboxed; they are never part of the video.
 */
export function FrameGuides({ width, height }: PictureSize) {
  const frameWidth = Math.min(width, height * FEED_RATIO);
  const frameHeight = frameWidth / FEED_RATIO;
  return (
    <svg
      data-testid="frame-guides"
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      className="pointer-events-none absolute inset-0 -z-1 size-full text-night-foreground"
      fill="none"
      stroke="currentColor"
    >
      <g className="opacity-40" vectorEffect="non-scaling-stroke">
        {[1, 2].map((third) => (
          <path
            key={third}
            vectorEffect="non-scaling-stroke"
            d={`M${(width * third) / 3} 0V${height}M0 ${(height * third) / 3}H${width}`}
          />
        ))}
      </g>
      <path
        vectorEffect="non-scaling-stroke"
        strokeDasharray="8 8"
        d={`M0 ${height / 3}H${width}`}
      />
      <rect
        vectorEffect="non-scaling-stroke"
        x={(width - frameWidth) / 2}
        y={(height - frameHeight) / 2}
        width={frameWidth}
        height={frameHeight}
        className="opacity-70"
      />
    </svg>
  );
}
