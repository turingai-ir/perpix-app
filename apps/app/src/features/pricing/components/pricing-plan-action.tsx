import { useState, type FC } from "react";
import { CircleCheckIcon, LoaderCircleIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

type PricingPlanActionKind = "buy" | "upgrade" | "renew" | "current" | "lower";

type PricingPlanActionProps = {
  kind: PricingPlanActionKind;
  isRecommended: boolean;
  isPending: boolean;
  isDisabled: boolean;
  /** Paid users get a confirm step because the backend replaces or extends. */
  needsConfirm: boolean;
  onPurchase: () => Promise<void>;
};

const LABEL_KEYS: Record<PricingPlanActionKind, string> = {
  buy: "features.pricing.purchase",
  upgrade: "features.pricing.upgrade",
  renew: "features.pricing.renew",
  current: "features.pricing.currentPlan",
  lower: "features.pricing.lowerTier",
};

const PricingPlanAction: FC<PricingPlanActionProps> = ({
  kind,
  isRecommended,
  isPending,
  isDisabled,
  needsConfirm,
  onPurchase,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [isConfirming, setIsConfirming] = useState(false);
  const isLocked = kind === "current" || kind === "lower";
  const showConfirm = needsConfirm && isConfirming && !isLocked;

  const handleClick = async () => {
    if (needsConfirm && !isConfirming) {
      setIsConfirming(true);
      return;
    }
    await onPurchase();
  };

  if (kind === "current") {
    return (
      <div
        role="status"
        className="flex min-h-touch items-center justify-center gap-2 rounded-control border border-primary/35 bg-primary/10 px-4 text-subhead font-bold text-foreground"
      >
        <CircleCheckIcon className="size-4 text-primary" aria-hidden="true" />
        {t("features.pricing.yourPlan")}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {showConfirm ? (
        <p
          role="status"
          className="text-footnote leading-6 text-muted-foreground"
        >
          {t("features.pricing.confirmNotice")}
        </p>
      ) : null}
      <Button
        type="button"
        variant={
          isRecommended || kind === "upgrade" || kind === "renew"
            ? "brand"
            : "outline"
        }
        size="lg"
        className="w-full"
        disabled={isPending || isDisabled || isLocked}
        onClick={handleClick}
      >
        {isPending ? (
          <LoaderCircleIcon className="animate-spin" />
        ) : (
          t(showConfirm ? "features.pricing.confirmAction" : LABEL_KEYS[kind])
        )}
      </Button>
      {showConfirm && !isPending ? (
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={() => setIsConfirming(false)}
        >
          {t("features.pricing.cancel")}
        </Button>
      ) : null}
    </div>
  );
};

export default PricingPlanAction;
