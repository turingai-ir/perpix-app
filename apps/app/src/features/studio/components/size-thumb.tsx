import { cn } from "@perpix/ui/lib/utils";

interface SizeThumbProps {
  width: number;
  height: number;
  className?: string;
}

/** A small tinted canvas in the design's own proportions, so sizes can be told apart at a glance. */
export function SizeThumb({ width, height, className }: SizeThumbProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center",
        className,
      )}
    >
      <span
        className="max-h-full max-w-full rounded-sm border border-glass-edge-light bg-linear-to-br from-accent-violet/60 to-accent-sky/50 shadow-raised"
        style={{
          aspectRatio: `${width} / ${height}`,
          [width >= height ? "width" : "height"]: "100%",
        }}
      />
    </span>
  );
}
