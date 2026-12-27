import { useEffect, useState } from "react";
import { BadgePercentIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTomanAmount, parseTokenAmount } from "@/shared/utils";

import { useTopupQuote } from "../hooks/wallet-queries";
import { formatUsdEquivalent } from "../model/format-usd";

type TopupDiscountHintProps = {
  /** The amount as typed, in tokens. */
  amount: string;
  minUsdmicro: number;
  maxUsdmicro: number;
};

const KEY = "pages.app.layout.sidebar.balanceCard.chargeWallet";
const DEBOUNCE_MS = 400;

/** Calm fixed-height summary: exact USD credit and the server's final Toman payable amount. */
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
  const quoteQuery = useTopupQuote(settledInRange ? settledUsdmicro : null);
  const quote = quoteQuery.data;

  if (!liveInRange) return null;

  const saving = quote?.discount_irr ?? 0;
  const payable = quote?.payable_irr ?? 0;
  const waitingForQuote =
    liveUsdmicro !== settledUsdmicro || quoteQuery.isFetching;

  return (
    <div
      aria-live="polite"
      className="mt-2 flex min-h-20 flex-col justify-center gap-2 rounded-control bg-muted/60 p-inset-sm text-body"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground">
          {t(`${KEY}.usdEquivalent`)}
        </span>
        <bdi dir="ltr" className="font-semibold text-foreground tabular-nums">
          {formatUsdEquivalent(liveUsdmicro)}
        </bdi>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/50 pt-2">
        <span className="text-muted-foreground">
          {t(`${KEY}.payableLabel`)}
        </span>
        {payable > 0 && !waitingForQuote ? (
          <span className="font-semibold text-foreground tabular-nums">
            {t(`${KEY}.payableValue`, { amount: formatTomanAmount(payable) })}
          </span>
        ) : (
          <span className="text-footnote text-muted-foreground">
            {waitingForQuote ? t(`${KEY}.quoteLoading`) : "—"}
          </span>
        )}
      </div>

      {saving > 0 && !waitingForQuote ? (
        <p className="flex items-center gap-2 text-footnote font-medium text-success tabular-nums">
          <BadgePercentIcon aria-hidden="true" className="size-4 shrink-0" />
          {t(`${KEY}.discountNow`, { amount: formatTomanAmount(saving) })}
        </p>
      ) : null}
    </div>
  );
}
