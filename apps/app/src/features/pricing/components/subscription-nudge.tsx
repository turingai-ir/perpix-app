import { useEffect, useEffectEvent } from "react";
import { SparklesIcon, XIcon } from "@animateicons/react/lucide";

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
  /** Called once, when it is really on the page. */
  onView?: () => void;
  onOpen?: () => void;
  /** Adds a close button; the caller remembers that it was pressed. */
  onDismiss?: () => void;
}

/**
 * A quiet pitch for people on the free plan: one line and one button that opens the plans of `kind`.
 * It shows nothing until the subscription is known, and never to someone who already pays.
 */
export function SubscriptionNudge({
  kind,
  message,
  className,
  onView,
  onOpen,
  onDismiss,
}: SubscriptionNudgeProps) {
  const { t } = useAppTranslate();
  const { openPricingFeature } = usePricingFeature();
  const subscription = useActiveSubscription(true, kind).data;
  const visible = Boolean(
    message && subscription?.plan.is_default && !isStoreBuild(),
  );
  const reportView = useEffectEvent(() => onView?.());
  useEffect(() => {
    if (visible) reportView();
  }, [visible]);
  if (!visible) return null;

  return (
    <div
      data-subscription-nudge
      className={cn(
        "pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center",
        className,
      )}
    >
      <Typography variant="footnote" tone="muted">
        {message}
      </Typography>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          shape="pill"
          onClick={() => {
            onOpen?.();
            openPricingFeature({ kind });
          }}
        >
          <SparklesIcon aria-hidden />
          {t("common.seePlans")}
        </Button>
        {onDismiss ? (
          <Button
            variant="plain"
            size="icon-sm"
            aria-label={t("common.close")}
            onClick={onDismiss}
          >
            <XIcon aria-hidden />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
