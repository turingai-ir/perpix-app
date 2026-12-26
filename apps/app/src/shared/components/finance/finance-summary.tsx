import type { ComponentType } from "react";

import { IconWell } from "@perpix/ui/components/icon-well";
import { Card } from "@perpix/ui/components/card";
import { cn } from "@perpix/ui/lib/utils";

type SummaryIcon = ComponentType<{
  size?: number;
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

const TONE_ICON_CLASS = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-warning",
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
          <IconWell className={cn("sm:size-touch", TONE_ICON_CLASS[tone])}>
            <Icon />
          </IconWell>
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
