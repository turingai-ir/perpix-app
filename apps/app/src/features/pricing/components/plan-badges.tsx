import { CrownIcon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { usePaidPlans } from "../hooks/use-paid-plans";

/** The name of each plan the user pays for. Nothing for a free user: no empty place, no sales pitch. */
export function PlanBadges() {
  const { plans, isLoading } = usePaidPlans();
  if (plans.length === 0) {
    return isLoading ? <Skeleton className="h-5 w-16 rounded-full" /> : null;
  }

  return plans.map(({ uuid, name }) => (
    <Badge key={uuid} variant="plan" size="sm" data-plan-badge>
      <CrownIcon aria-hidden />
      {name}
    </Badge>
  ));
}
