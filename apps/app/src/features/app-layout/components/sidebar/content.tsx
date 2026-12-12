import { type FC } from "react";

import AppLayoutSidebarWallet from "./wallet";
import AppLayoutSidebarHistory from "./history";
import AppLayoutSidebarNavigation from "./navigation";
import AppLayoutSidebarUserMenu from "./user-menu";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

type AppLayoutSidebarContentProps = {
  balanceUsdmicro: number;
  onOpenWalletCharge: () => void;
};

const AppLayoutSidebarContent: FC<AppLayoutSidebarContentProps> = ({
  balanceUsdmicro,
  onOpenWalletCharge,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <div className="relative z-1 flex h-full w-full min-w-0 flex-col gap-3 overflow-hidden p-3 [font-feature-settings:'ss01','ss02']">
      <nav
        aria-label={t("pages.app.layout.sidebar.toggle.menu")}
        className="flex min-h-0 min-w-0 flex-1 flex-col gap-3"
      >
        <AppLayoutSidebarNavigation />
        <div
          className="mx-2 h-px flex-none bg-glass-edge-light"
          aria-hidden="true"
        />
        <div className="min-h-0 flex-1 [scrollbar-width:none] overflow-x-hidden overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden">
          <AppLayoutSidebarHistory />
        </div>
      </nav>
      <div className="flex flex-none flex-col gap-2 border-t border-glass-edge-light pt-3">
        <AppLayoutSidebarWallet
          balanceUsdmicro={balanceUsdmicro}
          onOpenWalletCharge={onOpenWalletCharge}
        />
        <AppLayoutSidebarUserMenu />
      </div>
    </div>
  );
};

export default AppLayoutSidebarContent;
