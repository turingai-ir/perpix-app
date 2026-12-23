import { SparklesIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { isStoreBuild } from "@/shared/lib/app-store";
import { useActiveSubscription } from "../hooks/pricing-queries";
import { usePricingFeature } from "../hooks/use-pricing-feature";
import type { SchemaSubscriptionKind } from "@/shared/api";

interface SubscriptionNudgeProps {
  kind: SchemaSubscriptionKind;
  /** The one-line pitch, already translated. Nothing is shown without it. */
  message: string | null;
  className?: string;
}

/**
 * A quiet pitch for people on the free plan: one line and one button that opens the plans of `kind`.
 * It shows nothing until the subscription is known, and never to someone who already pays.
 */
export function SubscriptionNudge({
  kind,
  message,
  className,
}: SubscriptionNudgeProps) {
  const { t } = useAppTranslate();
  const { openPricingFeature } = usePricingFeature();
  const subscription = useActiveSubscription(true, kind).data;
  if (!message || !subscription?.plan.is_default || isStoreBuild()) return null;

  return (
    <div
      className={cn(
        "pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center",
        className,
      )}
    >
      <Typography variant="footnote" tone="muted">
        {message}
      </Typography>
      <Button
        variant="tinted"
        size="sm"
        shape="pill"
        onClick={() => openPricingFeature({ kind })}
      >
        <SparklesIcon aria-hidden />
        {t("common.seePlans")}
      </Button>
    </div>
  );
}
