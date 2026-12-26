import { memo, type FC } from "react";
import { useLocation } from "react-router";

import { edition } from "#edition";
import AppLayoutSidebarHistory from "#edition/task-history";

import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { getHistoryTaskType } from "../../model/sidebar-history";
import AppLayoutSidebarPlanCard from "./plan-card";
import AppLayoutSidebarNavigation from "./navigation";
import AppLayoutSidebarUserMenu from "./user-menu";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

/** Keeps the divider and scroll area mounted only on routes that actually show task history. */
const SidebarHistorySlot: FC = memo(function SidebarHistorySlot() {
  const { pathname } = useLocation();
  if (!getHistoryTaskType(pathname)) return null;

  return (
    <>
      <div
        className="mx-2 h-px flex-none bg-glass-edge-light"
        aria-hidden="true"
      />
      <ScrollArea
        className="flex min-h-32 flex-1 flex-col"
        viewportClassName="h-auto min-h-0 flex-1"
      >
        <AppLayoutSidebarHistory />
      </ScrollArea>
    </>
  );
});

type AppLayoutSidebarContentProps = {
  onOpenWalletCharge: () => void;
};

const AppLayoutSidebarContent: FC<AppLayoutSidebarContentProps> = ({
  onOpenWalletCharge,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <div className="relative z-1 flex h-full w-full min-w-0 flex-col gap-3 overflow-hidden p-3 [font-feature-settings:'ss01','ss02'] [@media(max-height:37.5rem)]:overflow-y-auto [@media(max-height:37.5rem)]:overscroll-contain">
      <nav
        aria-label={t("pages.app.layout.sidebar.toggle.menu")}
        className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain [@media(max-height:37.5rem)]:flex-none [@media(max-height:37.5rem)]:overflow-visible"
      >
        <div className="shrink-0">
          <AppLayoutSidebarNavigation />
        </div>
        {edition.hasTaskHistory ? <SidebarHistorySlot /> : null}
      </nav>
      <div className="flex flex-none flex-col gap-2 border-t border-glass-edge-light pt-3">
        <AppLayoutSidebarPlanCard
          onOpenWalletCharge={
            edition.hasWallet ? onOpenWalletCharge : undefined
          }
        />
        <AppLayoutSidebarUserMenu />
      </div>
    </div>
  );
};

export default memo(AppLayoutSidebarContent);
