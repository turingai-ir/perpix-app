import { CircleAlertIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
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
      <header className="pe-12">
        <div className="mb-4 flex size-touch items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <CircleAlertIcon aria-hidden="true" className="size-5" />
        </div>
        <WalletChargeTitle className="text-xl font-semibold">
          {t(`${key}.title`)}
        </WalletChargeTitle>
        <WalletChargeDescription className="mt-2 leading-6">
          {t(`${key}.description`)}
        </WalletChargeDescription>
      </header>
      <Button
        variant="brand"
        className="h-touch w-full font-semibold transition-transform duration-150 active:scale-[0.98]"
        onClick={onOpenPricing}
      >
        {t(`${key}.cta`)}
      </Button>
    </div>
  );
}
