import { useAtom, useAtomValue } from "jotai";
import {
  memo,
  Suspense,
  useCallback,
  useEffect,
  type CSSProperties,
  type FC,
} from "react";

import appLayoutAtom from "../../model/app-layout-state";

import { edition } from "#edition";
import { PhoneMenu } from "../phone-menu";
import AppLayoutSidebarContent from "./content";
import { SIDEBAR_SHELL_CLASS } from "./sidebar-styles";

import { cn } from "@/shared/lib/utils";
import { LazyModalFallback } from "@/shared/components/lazy-modal-fallback";
import { useViewportBreakpoint } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { pricingFeatureAtom, usePricingFeature } from "@/features/pricing";
import {
  useWallet,
  useWalletChargeDialog,
  WalletChargeFlow,
} from "@/features/wallet";

const AppLayoutSidebar: FC<{ sidebarWidth: string }> = ({ sidebarWidth }) => {
  const [appLayoutState, setAppLayoutState] = useAtom(appLayoutAtom);
  const breakpoints = useViewportBreakpoint();
  const walletState = useWallet();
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

  // A menu left open must not come back when a widened window narrows again.
  useEffect(() => {
    if (breakpoints.lg) closeMobileSidebar();
  }, [breakpoints.lg, closeMobileSidebar]);

  useBackDismiss(
    !breakpoints.lg && appLayoutState.isSidebarOpen,
    closeMobileSidebar,
  );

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

  const walletChargeFlow = isWalletChargeOpen ? (
    <Suspense fallback={<LazyModalFallback />}>
      <WalletChargeFlow
        balanceUsdmicro={balanceUsdmicro}
        open={isWalletChargeOpen}
        onOpenChange={setWalletChargeOpen}
        reason={walletChargeReason}
        suggestedAmountTokens={suggestedAmountTokens}
        requiresSubscription={false}
        onOpenPricing={openPricingFeature}
      />
    </Suspense>
  ) : null;

  if (breakpoints.lg) {
    return (
      <>
        <aside
          className={cn(
            SIDEBAR_SHELL_CLASS,
            "relative z-20 flex h-full min-h-0 w-(--sidebar-width) flex-col border-e text-sidebar-foreground",
          )}
          style={
            {
              "--sidebar-width": sidebarWidth,
            } as CSSProperties
          }
        >
          <AppLayoutSidebarContent
            onOpenWalletCharge={handleOpenWalletCharge}
          />
        </aside>
        {walletChargeFlow}
      </>
    );
  }
  return (
    <>
      {edition.hasPhoneMenu ? (
        <PhoneMenu
          open={appLayoutState.isSidebarOpen}
          onOpenChange={(open) =>
            setAppLayoutState((current) => ({
              ...current,
              isSidebarOpen: open,
            }))
          }
          onOpenWalletCharge={handleOpenWalletCharge}
        />
      ) : null}
      {walletChargeFlow}
    </>
  );
};

export default memo(AppLayoutSidebar);
