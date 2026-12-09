import type { ComponentType } from "react";
type LucideIcon = ComponentType<{ size?: number; className?: string; color?: string; "aria-hidden"?: boolean | "true" | "false" }>;
import type { CSSProperties } from "react";

import { cn } from "@perpix/ui/lib/utils";

const TONE_ICON_CLASS = {
  positive: "",
  negative: "bg-destructive/12 text-destructive",
  neutral: "bg-warning/12 text-warning",
} as const;

type FinanceSummaryItem = {
  label: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
  tone: "positive" | "neutral" | "negative";
};

export function FinanceSummary({
  items,
  className,
}: {
  items: readonly FinanceSummaryItem[];
  className?: string;
}) {
  return (
    <section
      className={cn(
        "relative z-3 mt-3.5 grid gap-3 sm:-mt-7 sm:grid-cols-3 sm:px-6",
        className,
      )}
      aria-label={items[0]?.label}
    >
      {items.map(({ label, value, unit, icon: Icon, tone }, index) => (
        <article
          key={label}
          className="flex min-h-22 min-w-0 animate-finance-rise items-center gap-3.5 rounded-2xl bg-card/86 p-4 shadow-modal inset-shadow-highlight-lg outline outline-[color-mix(in_oklab,var(--border)_72%,transparent)] backdrop-blur-xl backdrop-saturate-[118%] [animation-delay:calc((var(--finance-order)+1)*70ms)] not-supports-[backdrop-filter:blur(1px)]:bg-card motion-reduce:animate-none contrast-more:outline-2 sm:min-h-25"
          style={{ "--finance-order": index } as CSSProperties}
        >
          <span
            className={cn(
              "grid size-11 flex-none place-items-center rounded-xl bg-[var(--finance-accent-soft,color-mix(in_oklab,var(--primary)_16%,transparent))] text-[color:var(--finance-accent,var(--primary))] [&_svg]:size-5",
              TONE_ICON_CLASS[tone],
            )}
            aria-hidden="true"
          >
            <Icon />
          </span>
          <span className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs text-muted-foreground">{label}</span>
            <strong className="flex min-w-0 items-baseline gap-1.5 text-xl tabular-nums">
              <bdi className="wrap-anywhere">{value}</bdi>
              {unit ? (
                <small className="text-xs font-medium whitespace-nowrap text-muted-foreground">
                  {" "}
                  {unit}
                </small>
              ) : null}
            </strong>
          </span>
        </article>
      ))}
    </section>
  );
}
