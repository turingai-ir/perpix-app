import { useState } from "react";
import { PlusIcon, WalletIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useActiveSubscription, usePricingFeature } from "@/features/pricing";
import { useWallet, WalletChargeFlow } from "@/features/wallet";
import { useAppTranslate } from "@/shared/hooks";
import { FinanceHero } from "@/shared/components/finance/finance-hero";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";
import { FINANCE_CHIP_CLASS } from "@/shared/components/finance/finance-styles";

export function WalletHero() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const walletState = useWallet();
  const subscriptionState = useActiveSubscription();
  const { openPricingFeature } = usePricingFeature();
  const [chargeOpen, setChargeOpen] = useState(false);
  const balance = walletState.data?.balance_usdmicro ?? 0;
  let balanceLabel = t("pages.profile.finance.loading");
  if (walletState.isError)
    balanceLabel = t("pages.profile.finance.unavailable");
  if (walletState.isSuccess) {
    balanceLabel = `${formatTokenAmount(balance)} ${t("common.token")}`;
  }

  return (
    <>
      <FinanceHero
        kind="wallet"
        title={t("pages.profile.finance.walletTitle")}
        description={t("pages.profile.finance.walletDescription")}
        artLabel={t("pages.profile.finance.walletArt")}
      >
        <span className={FINANCE_CHIP_CLASS}>
          <WalletIcon aria-hidden="true" />
          <strong>{balanceLabel}</strong>
        </span>
        <Button variant="brand"
          type="button"
          className="h-11 rounded-xl bg-night-foreground px-4 text-night shadow-raised hover:bg-night-foreground/90"
          disabled={!walletState.isSuccess}
          onClick={() => setChargeOpen(true)}
        >
          <PlusIcon aria-hidden="true" />
          {t("pages.app.layout.sidebar.balanceCard.actions.addFunds")}
        </Button>
      </FinanceHero>
      <WalletChargeFlow
        balanceUsdmicro={balance}
        open={chargeOpen}
        onOpenChange={setChargeOpen}
        requiresSubscription={subscriptionState.data?.plan.is_default === true}
        onOpenPricing={openPricingFeature}
      />
    </>
  );
}
