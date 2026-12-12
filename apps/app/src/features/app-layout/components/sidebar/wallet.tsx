import { CirclePlusIcon, WalletIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";

type AppLayoutSidebarWalletProps = {
  balanceUsdmicro: number;
  onOpenWalletCharge: () => void;
};

function AppLayoutSidebarWallet({
  balanceUsdmicro,
  onOpenWalletCharge,
}: AppLayoutSidebarWalletProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <section
      aria-label={t("pages.app.layout.sidebar.balanceCard.title")}
      className="flex min-w-0 items-center gap-3 rounded-control border border-glass-edge-light bg-primary/8 p-2 ps-3"
    >
      <WalletIcon
        aria-hidden="true"
        className="size-4.5 flex-none text-primary"
      />
      <div className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-caption text-muted-foreground">
          {t("pages.app.layout.sidebar.balanceCard.title")}
        </span>
        <span className="flex items-baseline gap-1 text-headline font-bold tabular-nums">
          <span dir="ltr">{formatTokenAmount(balanceUsdmicro)}</span>
          <small className="text-caption font-medium text-muted-foreground">
            {t("common.token")}
          </small>
        </span>
      </div>
      <Button
        variant="tinted"
        size="icon-sm"
        shape="pill"
        aria-label={t(
          "pages.app.layout.sidebar.balanceCard.chargeWallet.title",
        )}
        title={t("pages.app.layout.sidebar.balanceCard.chargeWallet.title")}
        onClick={onOpenWalletCharge}
      >
        <CirclePlusIcon aria-hidden="true" className="size-4" />
      </Button>
    </section>
  );
}

export default AppLayoutSidebarWallet;
