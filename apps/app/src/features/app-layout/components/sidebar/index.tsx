import { XIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { useAtom, useAtomValue } from "jotai";
import {
  memo,
  Suspense,
  useCallback,
  useEffect,
  type CSSProperties,
  type FC,
  type RefObject,
} from "react";

import appLayoutAtom from "../../model/app-layout-state";

import AppLayoutSidebarContent from "./content";
import { SIDEBAR_SHELL_CLASS } from "./sidebar-styles";

import { cn } from "@/shared/lib/utils";
import { LazyModalFallback } from "@/shared/components/lazy-modal-fallback";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { APP_I18_KEYS } from "@/shared/i18n";
import {
  pricingFeatureAtom,
  useActiveSubscription,
  usePricingFeature,
} from "@/features/pricing";
import {
  useWallet,
  useWalletChargeDialog,
  WalletChargeFlow,
} from "@/features/wallet";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@perpix/ui/components/sheet";

const AppLayoutSidebar: FC<{
  sidebarWidth: string;
  sidebarRef: RefObject<HTMLElement | null>;
}> = ({ sidebarWidth, sidebarRef }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [appLayoutState, setAppLayoutState] = useAtom(appLayoutAtom);
  const breakpoints = useViewportBreakpoint();
  const walletState = useWallet();
  const activeSubscriptionState = useActiveSubscription();
  const { openPricingFeature } = usePricingFeature();
  const {
    isWalletChargeOpen,
    openWalletCharge,
    setWalletChargeOpen,
    walletChargeReason,
    suggestedAmountTokens,
  } = useWalletChargeDialog();
  const isPricingOpen = useAtomValue(pricingFeatureAtom).open;
  const balanceUsdmicro = walletState.data?.balance_usdmicro ?? 0;

  const closeMobileSidebar = useCallback(() => {
    setAppLayoutState((current) =>
      current.isSidebarOpen ? { ...current, isSidebarOpen: false } : current,
    );
  }, [setAppLayoutState]);

  useBackDismiss(!breakpoints.lg && appLayoutState.isSidebarOpen, closeMobileSidebar);

  // The menu Sheet and a dialog are both modal; never let them stack on small screens.
  const hasOverlayOpen = isPricingOpen || isWalletChargeOpen;
  useEffect(() => {
    if (breakpoints.lg || !hasOverlayOpen) return;
    setAppLayoutState((current) =>
      current.isSidebarOpen ? { ...current, isSidebarOpen: false } : current,
    );
  }, [breakpoints.lg, hasOverlayOpen, setAppLayoutState]);
  const handleOpenWalletCharge = useCallback(() => {
    if (!breakpoints.lg) {
      setAppLayoutState((current) =>
        current.isSidebarOpen ? { ...current, isSidebarOpen: false } : current,
      );
    }
    openWalletCharge();
  }, [breakpoints.lg, openWalletCharge, setAppLayoutState]);

  const sidebarContent = (
    <AppLayoutSidebarContent onOpenWalletCharge={handleOpenWalletCharge} />
  );

  const walletChargeFlow = isWalletChargeOpen ? (
    <Suspense fallback={<LazyModalFallback />}>
      <WalletChargeFlow
        balanceUsdmicro={balanceUsdmicro}
        open={isWalletChargeOpen}
        onOpenChange={setWalletChargeOpen}
        reason={walletChargeReason}
        suggestedAmountTokens={suggestedAmountTokens}
        requiresSubscription={
          activeSubscriptionState.data?.plan.is_default === true
        }
        onOpenPricing={openPricingFeature}
      />
    </Suspense>
  ) : null;

  if (breakpoints.lg) {
    return (
      <>
        <aside
          ref={sidebarRef}
          inert={!appLayoutState.isSidebarOpen}
          aria-hidden={!appLayoutState.isSidebarOpen}
          className={cn(
            SIDEBAR_SHELL_CLASS,
            "relative z-20 flex h-full min-h-0 w-(--sidebar-width) flex-col border-e text-sidebar-foreground transition-[transform,opacity] duration-300 ease-in-out motion-reduce:transition-none",
            appLayoutState.isSidebarOpen
              ? "translate-x-0 opacity-100"
              : "translate-x-full opacity-0",
          )}
          style={
            {
              "--sidebar-width": sidebarWidth,
            } as React.CSSProperties
          }
        >
          {sidebarContent}
        </aside>
        {walletChargeFlow}
      </>
    );
  }
  return (
    <>
      <Sheet
        open={appLayoutState.isSidebarOpen}
        onOpenChange={(open) =>
          setAppLayoutState((current) => ({
            ...current,
            isSidebarOpen: open,
          }))
        }
      >
        <SheetContent
          dir="rtl"
          side="inline-start"
          className={cn(
            SIDEBAR_SHELL_CLASS,
            "fixed z-60 h-dvh max-h-dvh w-[min(var(--sidebar-width),100dvw)] max-w-full min-w-0 overflow-x-hidden overscroll-contain bg-sidebar/92 p-0",
          )}
          style={
            {
              "--sidebar-width": sidebarWidth,
            } as CSSProperties
          }
        >
          <SheetHeader className="flex-row items-center justify-between px-4 pe-4 pt-3">
            <SheetTitle className="text-headline">
              {t("pages.app.layout.sidebar.toggle.menu")}
            </SheetTitle>
            <SheetClose
              aria-label={t("common.close")}
              render={<Button variant="glass" size="icon-sm" />}
            >
              <XIcon aria-hidden="true" />
            </SheetClose>
          </SheetHeader>
          {sidebarContent}
        </SheetContent>
      </Sheet>
      {walletChargeFlow}
    </>
  );
};

export default memo(AppLayoutSidebar);
