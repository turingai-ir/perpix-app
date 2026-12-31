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
import { LOW_BALANCE_USDMICRO } from "../../model/connection";

/** Without balance a connected tool is refused, so say it before that happens. */
export const LowBalanceNotice: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const wallet = useWallet();
  const { openWalletCharge } = useWalletChargeDialog();
  const balance = wallet.data?.balance_usdmicro ?? 0;
  if (!wallet.isSuccess || balance >= LOW_BALANCE_USDMICRO) return null;

  return (
    <Alert variant="warning" surface="solid">
      <AlertDescription>
        {t(
          balance > 0
            ? "pages.developers.connect.lowBalance"
            : "pages.developers.connect.noBalance",
        )}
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
