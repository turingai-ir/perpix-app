import { useEffect, useState } from "react";
import { BadgePercentIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import {
  formatLocalizedNumber,
  formatTomanAmount,
  parseTokenAmount,
} from "@/shared/utils";

import { useTopupQuote } from "../hooks/wallet-queries";

type TopupDiscountHintProps = {
  /** The amount as typed, in tokens. */
  amount: string;
  minUsdmicro: number;
  maxUsdmicro: number;
};

const KEY = "pages.app.layout.sidebar.balanceCard.chargeWallet";
const DEBOUNCE_MS = 400;

function formatUsdEquivalent(usdmicro: number): string {
  const usd = usdmicro / 1_000_000;
  const maxDecimals = usdmicro % 10_000 === 0 ? 2 : 3;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: maxDecimals,
  }).format(usd);
}

/** Single summary for the amount being bought: exact USD credit plus the server's final Toman quote. */
export function TopupDiscountHint({
  amount,
  minUsdmicro,
  maxUsdmicro,
}: TopupDiscountHintProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [settled, setSettled] = useState(amount);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(amount), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [amount]);

  const liveUsdmicro = parseTokenAmount(amount);
  const liveInRange =
    liveUsdmicro !== null &&
    liveUsdmicro >= minUsdmicro &&
    liveUsdmicro <= maxUsdmicro;

  const settledUsdmicro = parseTokenAmount(settled);
  const settledInRange =
    settledUsdmicro !== null &&
    settledUsdmicro >= minUsdmicro &&
    settledUsdmicro <= maxUsdmicro;
  const quote = useTopupQuote(settledInRange ? settledUsdmicro : null).data;

  if (!liveInRange) return null;

  const saving = quote?.discount_irr ?? 0;
  const payable = quote?.payable_irr ?? 0;
  const next = quote?.next_tier ?? null;
  const nextSaving = next?.discount_irr ?? 0;
  const showNext = next !== null && nextSaving > saving;

  return (
    <div
      aria-live="polite"
      className="mt-2 flex flex-col gap-2 rounded-2xl border border-border/70 bg-muted/30 px-4 py-3 text-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground">
          {t(`${KEY}.usdEquivalent`)}
        </span>
        <bdi dir="ltr" className="font-semibold text-foreground tabular-nums">
          {formatUsdEquivalent(liveUsdmicro)}
        </bdi>
      </div>

      {payable > 0 ? (
        <div className="flex items-center justify-between gap-3 border-t border-border/50 pt-2">
          <span className="text-muted-foreground">
            {t(`${KEY}.payableLabel`)}
          </span>
          <span className="font-semibold text-foreground tabular-nums">
            {t(`${KEY}.payableValue`, { amount: formatTomanAmount(payable) })}
          </span>
        </div>
      ) : null}

      {saving > 0 ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-accent-emerald tabular-nums">
          <BadgePercentIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {t(`${KEY}.discountNow`, { amount: formatTomanAmount(saving) })}
        </p>
      ) : null}

      {showNext ? (
        <p className="text-xs text-muted-foreground tabular-nums">
          {t(`${KEY}.discountNext`, {
            tokens: formatLocalizedNumber({
              value: next.from_amount_usdmicro / 1000,
            }),
            amount: formatTomanAmount(nextSaving),
          })}
        </p>
      ) : null}
    </div>
  );
}
