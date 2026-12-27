const MAX_SIDE = 20;

/** Draws a ratio such as `9:16`; anything else gets a square. */
export function RatioShape({ ratio }: { ratio: string }) {
  const [width, height] = ratio.split(":").map(Number);
  const isRatio = width > 0 && height > 0;
  const scale = isRatio ? MAX_SIDE / Math.max(width, height) : 0;
  return (
    <span
      aria-hidden="true"
      className="grid size-5 shrink-0 place-items-center"
    >
      <span
        className="block rounded-xs border-2 border-current"
        style={{
          width: isRatio ? Math.max(8, Math.round(width * scale)) : MAX_SIDE,
          height: isRatio ? Math.max(8, Math.round(height * scale)) : MAX_SIDE,
        }}
      />
    </span>
  );
}
