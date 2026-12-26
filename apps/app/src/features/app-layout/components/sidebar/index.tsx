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

const WalletChargeDialogHost: FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: ReturnType<typeof useWalletChargeDialog>["walletChargeReason"];
  suggestedAmountTokens: ReturnType<
    typeof useWalletChargeDialog
  >["suggestedAmountTokens"];
  onOpenPricing: ReturnType<typeof usePricingFeature>["openPricingFeature"];
}> = ({
  open,
  onOpenChange,
  reason,
  suggestedAmountTokens,
  onOpenPricing,
}) => {
  const walletState = useWallet();
  const balanceUsdmicro = walletState.data?.balance_usdmicro ?? 0;

  return (
    <Suspense fallback={<LazyModalFallback />}>
      <WalletChargeFlow
        balanceUsdmicro={balanceUsdmicro}
        open={open}
        onOpenChange={onOpenChange}
        reason={reason}
        suggestedAmountTokens={suggestedAmountTokens}
        requiresSubscription={false}
        onOpenPricing={onOpenPricing}
      />
    </Suspense>
  );
};

const AppLayoutSidebar: FC<{ sidebarWidth: string }> = ({ sidebarWidth }) => {
  const [appLayoutState, setAppLayoutState] = useAtom(appLayoutAtom);
  const breakpoints = useViewportBreakpoint();
  const { openPricingFeature } = usePricingFeature();
  const {
    isWalletChargeOpen,
    openWalletCharge,
    setWalletChargeOpen,
    walletChargeReason,
    suggestedAmountTokens,
  } = useWalletChargeDialog();
  const isPricingOpen = useAtomValue(pricingFeatureAtom).open;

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
    <WalletChargeDialogHost
      open={isWalletChargeOpen}
      onOpenChange={setWalletChargeOpen}
      reason={walletChargeReason}
      suggestedAmountTokens={suggestedAmountTokens}
      onOpenPricing={openPricingFeature}
    />
  ) : null;

  if (breakpoints.lg) {
    return (
      <>
        <aside
          data-shell-sidebar
          className={cn(
            SIDEBAR_SHELL_CLASS,
            "relative z-20 flex h-full min-h-0 w-(--sidebar-width) flex-col border-e text-sidebar-foreground [view-transition-name:app-sidebar]",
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
      {walletChargeFlow}
    </>
  );
};

export default memo(AppLayoutSidebar);
