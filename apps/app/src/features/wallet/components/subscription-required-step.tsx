import { CircleAlertIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { IconWell } from "@perpix/ui/components/icon-well";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import {
  WalletChargeDescription,
  WalletChargeTitle,
} from "./wallet-charge-surface";

export function SubscriptionRequiredStep({
  onOpenPricing,
}: {
  onOpenPricing: () => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const key =
    "pages.app.layout.sidebar.balanceCard.chargeWallet.subscriptionRequiredAlert";

  return (
    <div className="space-y-6">
      <header className="ps-12">
        <IconWell tone="warning" className="mb-3">
          <CircleAlertIcon />
        </IconWell>
        <WalletChargeTitle className="text-title-3 font-semibold">
          {t(`${key}.title`)}
        </WalletChargeTitle>
        <WalletChargeDescription className="mt-2 leading-6">
          {t(`${key}.description`)}
        </WalletChargeDescription>
      </header>
      <Button
        variant="brand"
        size="xl"
        className="w-full"
        onClick={onOpenPricing}
      >
        {t(`${key}.cta`)}
      </Button>
    </div>
  );
}
