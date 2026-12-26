import { useState } from "react";
import { atom, useAtom } from "jotai";

import { loadPageSafely } from "@/features/auth";
import type { SchemaPaymentResponse } from "@/shared/api";
import ErrorSection from "@/shared/components/error-section";
import LoadingSection from "@/shared/components/loading-section";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount, parseTokenAmount } from "@/shared/utils";
import { isSafeExternalUrl } from "@/shared/utils/safe-external-url";

import { CheckoutStepMotion } from "./checkout-step-motion";
import { SubscriptionRequiredStep } from "./subscription-required-step";
import { TokenAmountStep } from "./token-amount-step";
import { WalletChargeConfirmStep } from "./wallet-charge-confirm-step";
import { useChargeWallet, useTopupPolicy } from "../hooks/wallet-queries";
import { WalletChargeSurface } from "./wallet-charge-surface";
import type { WalletChargeReason } from "../hooks/use-wallet-charge-dialog";

type WalletChargeFlowProps = {
  balanceUsdmicro: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requiresSubscription: boolean;
  onOpenPricing: () => void;
  reason?: WalletChargeReason;
  suggestedAmountTokens?: string;
};

type PendingPayment = SchemaPaymentResponse & { payment_url: string };

// The flow mounts only while the dialog is open, so the last amount lives outside it.
const lastChargeAmountAtom = atom("");

function canConfirmPayment(
  response: SchemaPaymentResponse,
): response is PendingPayment {
  return Boolean(
    response.payment_url &&
    isSafeExternalUrl(response.payment_url) &&
    !response.requires_review &&
    response.status === "PENDING" &&
    response.financial_status === "PENDING",
  );
}

export function WalletChargeFlow({
  balanceUsdmicro,
  open,
  onOpenChange,
  requiresSubscription,
  onOpenPricing,
  reason,
  suggestedAmountTokens,
}: WalletChargeFlowProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const chargeWalletState = useChargeWallet();
  const [amount, setAmount] = useAtom(lastChargeAmountAtom);
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(
    null,
  );
  const policy = useTopupPolicy(open && !requiresSubscription);

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      chargeWalletState.reset();
      setPendingPayment(null);
    }
  };

  const createPayment = async (nextAmount: string) => {
    const amountUsdmicro = parseTokenAmount(nextAmount);
    if (amountUsdmicro === null) return;
    setAmount(nextAmount);
    chargeWalletState.reset();
    try {
      const response = await chargeWalletState.mutateAsync({
        body: { amount_usdmicro: amountUsdmicro },
      });
      if (canConfirmPayment(response)) {
        setPendingPayment(response);
      } else {
        handleOpenChange(false);
        void loadPageSafely(`/payment/verify/${response.execution_uuid}`);
      }
    } catch {
      // The mutation state renders the localized recovery action.
    }
  };

  let content = policy.isError ? (
    <ErrorSection onRetry={() => void policy.refetch()} />
  ) : (
    <LoadingSection variant="dialog" />
  );
  let stepKey = "amount";

  if (pendingPayment) {
    stepKey = "confirm";
    content = (
      <WalletChargeConfirmStep
        amountTokens={amount}
        payment={pendingPayment}
        onEdit={() => {
          chargeWalletState.reset();
          setPendingPayment(null);
        }}
        onClose={() => handleOpenChange(false)}
      />
    );
  } else if (policy.data) {
    content = (
      <TokenAmountStep
        balance={formatTokenAmount(balanceUsdmicro)}
        limits={{
          minUsdmicro: policy.data.min_amount_usdmicro,
          maxUsdmicro: policy.data.max_amount_usdmicro,
        }}
        initialAmount={suggestedAmountTokens || amount}
        isError={chargeWalletState.isError}
        isPending={chargeWalletState.isPending}
        notice={
          reason
            ? t(
                `pages.app.layout.sidebar.balanceCard.chargeWallet.reasons.${reason}`,
              )
            : undefined
        }
        onRetry={chargeWalletState.reset}
        onSubmit={createPayment}
      />
    );
  }

  if (requiresSubscription) {
    stepKey = "subscription";
    content = (
      <SubscriptionRequiredStep
        onOpenPricing={() => {
          handleOpenChange(false);
          onOpenPricing();
        }}
      />
    );
  }

  return (
    <WalletChargeSurface
      open={open}
      onOpenChange={handleOpenChange}
      closeLabel={t("pages.app.layout.sidebar.balanceCard.chargeWallet.close")}
    >
      <CheckoutStepMotion stepKey={stepKey}>{content}</CheckoutStepMotion>
    </WalletChargeSurface>
  );
}
