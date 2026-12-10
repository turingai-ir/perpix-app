import { ArrowUpLeftIcon, WalletIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { IconTile } from "./sidebar-parts";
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
    <Card
      render={<section />}
      variant="glass"
      padding="default"
      className="gap-3 overflow-hidden bg-[radial-gradient(120%_90%_at_90%_0%,color-mix(in_srgb,var(--primary)_18%,transparent),transparent_62%)]"
      aria-label={t("pages.app.layout.sidebar.balanceCard.title")}
      onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
      onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
      onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-footnote font-semibold text-muted-foreground">
          {t("pages.app.layout.sidebar.balanceCard.title")}
        </span>
        <IconTile className="size-8 rounded-control border-glass-edge-light bg-primary/14 text-primary shadow-[0_0_16px_color-mix(in_srgb,var(--primary)_26%,transparent)] inset-shadow-highlight">
          <WalletIcon aria-hidden="true" />
        </IconTile>
      </div>
      <div className="flex items-baseline gap-1.5 text-title-1 leading-tight font-bold tracking-tight tabular-nums">
        <span dir="ltr">{formatTokenAmount(balanceUsdmicro)}</span>
        <small className="text-caption font-medium tracking-normal text-muted-foreground">
          {t("common.token")}
        </small>
      </div>
      <Button
        variant="tinted"
        size="default"
        className="w-full justify-between"
        onClick={onOpenWalletCharge}
      >
        <span>
          {t("pages.app.layout.sidebar.balanceCard.chargeWallet.title")}
        </span>
        <ArrowUpLeftIcon aria-hidden="true" size={16} />
      </Button>
    </Card>
  );
}

export default AppLayoutSidebarWallet;
