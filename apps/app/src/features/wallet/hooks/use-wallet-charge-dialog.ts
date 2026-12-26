import { useCallback } from "react";
import { atom, useAtom } from "jotai";

import { trackEvent } from "@/shared/lib/analytics";
import { explainNoPurchase, isStoreBuild } from "@/shared/lib/app-store";

/** Why the charge dialog was opened, so it can explain the next step. */
export type WalletChargeReason = "insufficientBalance";

type WalletChargeDialogState = {
  open: boolean;
  reason?: WalletChargeReason;
  suggestedAmountTokens?: string;
};

const walletChargeDialogAtom = atom<WalletChargeDialogState>({ open: false });

export function useWalletChargeDialog() {
  const [state, setState] = useAtom(walletChargeDialogAtom);

  const openWalletCharge = useCallback(
    (reason?: WalletChargeReason, suggestedAmountTokens?: string) => {
      if (isStoreBuild()) {
        explainNoPurchase();
        return;
      }
      trackEvent(
        reason ? `wallet_charge_open:${reason}` : "wallet_charge_open",
      );
      setState({ open: true, reason, suggestedAmountTokens });
    },
    [setState],
  );
  const setWalletChargeOpen = useCallback(
    (open: boolean) =>
      setState((current) => (open ? { ...current, open } : { open: false })),
    [setState],
  );

  return {
    isWalletChargeOpen: state.open,
    openWalletCharge,
    setWalletChargeOpen,
    walletChargeReason: state.reason,
    suggestedAmountTokens: state.suggestedAmountTokens,
  };
}
