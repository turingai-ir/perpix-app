import type { ComponentType } from "react";

import { Card } from "@perpix/ui/components/card";
import { cn } from "@perpix/ui/lib/utils";

type SummaryIcon = ComponentType<{
  size?: number;
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

const TONE_ICON_CLASS = {
  positive: "bg-success/12 text-success",
  negative: "bg-destructive/12 text-destructive",
  neutral: "bg-warning/12 text-warning",
} as const;

type FinanceSummaryItem = {
  label: string;
  value: string;
  unit?: string;
  icon: SummaryIcon;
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
      className={cn("grid grid-cols-3 gap-2 sm:gap-3", className)}
      aria-label={items[0]?.label}
    >
      {items.map(({ label, value, unit, icon: Icon, tone }) => (
        <Card
          key={label}
          render={<article />}
          padding="sm"
          className="min-w-0 gap-2 sm:flex-row sm:items-center sm:gap-3"
        >
          <span
            className={cn(
              "grid size-8 flex-none place-items-center rounded-control sm:size-touch [&_svg]:size-4 sm:[&_svg]:size-5",
              TONE_ICON_CLASS[tone],
            )}
            aria-hidden="true"
          >
            <Icon />
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-caption text-muted-foreground sm:text-footnote">
              {label}
            </span>
            <strong className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-headline tabular-nums sm:text-title-3">
              <bdi className="wrap-anywhere">{value}</bdi>
              {unit ? (
                <small className="text-footnote font-normal whitespace-nowrap text-muted-foreground">
                  {" "}
                  {unit}
                </small>
              ) : null}
            </strong>
          </span>
        </Card>
      ))}
    </section>
  );
}
