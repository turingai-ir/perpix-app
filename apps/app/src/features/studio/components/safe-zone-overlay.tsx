import { REELS_SAFE } from "@perpix/caption-renderer";

/**
 * Non-interactive dashed frame over portrait videos showing the area clear of
 * Instagram Reels / TikTok top, bottom, and right-side UI controls.
 */
export function SafeZoneOverlay() {
  const top = `${REELS_SAFE.top * 100}%`;
  const bottom = `${REELS_SAFE.bottom * 100}%`;
  const left = `${REELS_SAFE.side * 100}%`;
  const right = `${REELS_SAFE.right * 100}%`;

  return (
    <div
      data-testid="safe-zone-overlay"
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute inset-x-0 top-0 bg-night/30"
        style={{ height: top }}
      />
      <div
        className="absolute inset-x-0 bottom-0 bg-night/30"
        style={{ height: bottom }}
      />
      <div
        className="absolute left-0 bg-night/30"
        style={{ top, bottom, width: left }}
      />
      <div
        className="absolute right-0 bg-night/30"
        style={{ top, bottom, width: right }}
      />
      <div
        className="absolute border border-dashed border-night-foreground/60"
        style={{ top, bottom, left, right }}
      />
    </div>
  );
}
