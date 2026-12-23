import { PlusIcon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { useWallet, useWalletChargeDialog } from "@/features/wallet";
import { useAppTranslate } from "@/shared/hooks";
import { FinancePageHeader } from "@/shared/components/finance";
import { APP_I18_KEYS } from "@/shared/i18n";
import { isStoreBuild } from "@/shared/lib/app-store";
import { formatTokenAmount } from "@/shared/utils";

export function WalletHero() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const walletState = useWallet();
  const { openWalletCharge } = useWalletChargeDialog();
  const balance = walletState.data?.balance_usdmicro ?? 0;
  let balanceLabel = t("pages.profile.finance.loading");
  if (walletState.isError)
    balanceLabel = t("pages.profile.finance.unavailable");
  if (walletState.isSuccess) {
    balanceLabel = `${formatTokenAmount(balance)} ${t("common.token")}`;
  }

  return (
    <FinancePageHeader
      title={t("pages.profile.finance.walletTitle")}
      description={t("pages.profile.finance.walletDescription")}
    >
      <Badge variant="outline">{balanceLabel}</Badge>
      {isStoreBuild() ? null : (
        <Button
          variant="brand"
          type="button"
          disabled={!walletState.isSuccess}
          onClick={() => openWalletCharge()}
        >
          <PlusIcon aria-hidden="true" />
          {t("pages.app.layout.sidebar.balanceCard.actions.addFunds")}
        </Button>
      )}
    </FinancePageHeader>
  );
}
