import { IconWell } from "@perpix/ui/components/icon-well";
import type { ReactNode } from "react";
import { METRIC_CARD_CLASS } from "../model/dashboard-styles";

interface DashboardMetricCardProps {
  children: ReactNode;
  icon: ReactNode;
  label: string;
}

export function DashboardMetricCard({
  children,
  icon,
  label,
}: DashboardMetricCardProps) {
  return (
    <div className={METRIC_CARD_CLASS}>
      <IconWell className="mb-5">{icon}</IconWell>
      <p className="text-xs text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}
