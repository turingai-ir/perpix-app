import type { FC } from "react";

import {
  Alert,
  AlertAction,
  AlertDescription,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { useWallet, useWalletChargeDialog } from "@/features/wallet";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

/** Without balance the tool connects but every request is refused, so say it before the setup. */
export const LowBalanceNotice: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const wallet = useWallet();
  const { openWalletCharge } = useWalletChargeDialog();
  if (!wallet.isSuccess || (wallet.data?.balance_usdmicro ?? 0) > 0) {
    return null;
  }

  return (
    <Alert variant="warning" surface="solid">
      <AlertDescription>
        {t("pages.developers.connect.noBalance")}
      </AlertDescription>
      <AlertAction>
        <Button
          variant="outline"
          size="sm"
          onClick={() => openWalletCharge(undefined, "2000")}
        >
          {t("pages.developers.walletCharge")}
        </Button>
      </AlertAction>
    </Alert>
  );
};
