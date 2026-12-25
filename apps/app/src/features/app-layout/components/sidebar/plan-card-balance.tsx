import type { FC } from "react";
import { CirclePlusIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useWallet } from "@/features/wallet";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { isStoreBuild } from "@/shared/lib/app-store";
import { formatTokenAmount } from "@/shared/utils";

const PREFIX = "pages.app.layout.sidebar.balanceCard";

/** The token balance, with the way to top it up. */
export const PlanCardBalance: FC<{ onOpenWalletCharge: () => void }> = ({
  onOpenWalletCharge,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const balanceUsdmicro = useWallet().data?.balance_usdmicro ?? 0;

  return (
    <div
      role="group"
      aria-label={t(`${PREFIX}.title`)}
      className="flex items-center gap-2"
    >
      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <small className="text-caption text-muted-foreground">
          {t(`${PREFIX}.title`)}
        </small>
        <span className="flex items-baseline gap-1 text-title-3 font-bold tabular-nums">
          <span dir="ltr">{formatTokenAmount(balanceUsdmicro)}</span>
          <small className="text-caption font-medium text-muted-foreground">
            {t("common.token")}
          </small>
        </span>
      </div>
      {isStoreBuild() ? null : (
        <Button
          variant="subtle"
          size="icon-sm"
          shape="pill"
          aria-label={t(`${PREFIX}.chargeWallet.title`)}
          title={t(`${PREFIX}.chargeWallet.title`)}
          onClick={onOpenWalletCharge}
        >
          <CirclePlusIcon aria-hidden="true" className="size-4" />
        </Button>
      )}
    </div>
  );
};
