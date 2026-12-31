import { PlusIcon, Trash2Icon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { UsdmicroInputHint } from "@/components/custom/usdmicro-amount";
import { useAppTranslate } from "@/hooks";
import {
  effectiveProfit,
  MAX_TIERS,
  type TierForm,
} from "../model/topup-policy-form";
import { UsdmicroInput } from "@/components/custom/usdmicro-input";

const faNumber = (value: string) =>
  value === "—" ? value : new Intl.NumberFormat("fa-IR").format(Number(value));

type Props = {
  tiers: TierForm[];
  profitPercent: string;
  onChange: (tiers: TierForm[]) => void;
};

/** The discount leagues: a charge from the given micro-dollar amount up to the next league gets that discount. */
export function TopupTiersEditor({ tiers, profitPercent, onChange }: Props) {
  const { t } = useAppTranslate();
  const update = (index: number, patch: Partial<TierForm>) =>
    onChange(
      tiers.map((tier, i) => (i === index ? { ...tier, ...patch } : tier)),
    );

  return (
    <div className="space-y-3">
      <div className="hidden grid-cols-[1fr_1fr_1fr_auto] gap-3 text-footnote font-semibold text-muted-foreground sm:grid">
        <span>
          {t("features.finance.topupPolicy.tierFrom", {
            defaultValue: "از مبلغ شارژ (میکرودلار)",
          })}
        </span>
        <span>
          {t("features.finance.topupPolicy.tierDiscount", {
            defaultValue: "تخفیف روی سود ما (٪)",
          })}
        </span>
        <span>
          {t("features.finance.topupPolicy.tierEffective", {
            defaultValue: "سود ما بعد از تخفیف (٪)",
          })}
        </span>
        <span className="w-9" />
      </div>
      {tiers.map((tier, index) => (
        <div
          key={index}
          className="grid grid-cols-1 items-start gap-3 rounded-control border border-border/60 p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:border-0 sm:p-0"
        >
          <div className="space-y-1">
            <span className="block text-footnote font-semibold text-muted-foreground sm:hidden">
              {t("features.finance.topupPolicy.tierFrom", {
                defaultValue: "از مبلغ شارژ (میکرودلار)",
              })}
            </span>
            <UsdmicroInput
              aria-label={t("features.finance.topupPolicy.tierFrom", {
                defaultValue: "از مبلغ شارژ (میکرودلار)",
              })}
              value={tier.fromUsdmicro}
              disabled={index === 0}
              onValueChange={(v) => update(index, { fromUsdmicro: v })}
            />
            <UsdmicroInputHint value={tier.fromUsdmicro} />
          </div>
          <div className="space-y-1">
            <span className="block text-footnote font-semibold text-muted-foreground sm:hidden">
              {t("features.finance.topupPolicy.tierDiscount", {
                defaultValue: "تخفیف روی سود ما (٪)",
              })}
            </span>
            <Input
              aria-label={t("features.finance.topupPolicy.tierDiscount", {
                defaultValue: "تخفیف روی سود ما (٪)",
              })}
              dir="ltr"
              inputMode="numeric"
              value={tier.discountPercent}
              onChange={(e) =>
                update(index, { discountPercent: e.target.value })
              }
            />
          </div>
          <div className="flex items-center justify-between gap-2 sm:block">
            <span className="text-footnote font-semibold text-muted-foreground sm:hidden">
              {t("features.finance.topupPolicy.tierEffective", {
                defaultValue: "سود ما بعد از تخفیف (٪)",
              })}
            </span>
            <span className="text-body font-semibold tabular-nums sm:block sm:pt-2">
              {faNumber(effectiveProfit(profitPercent, tier.discountPercent))}٪
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={index === 0}
            aria-label={t("features.finance.topupPolicy.removeTier", {
              defaultValue: "حذف لیگ",
            })}
            className="justify-self-end sm:justify-self-auto"
            onClick={() => onChange(tiers.filter((_, i) => i !== index))}
          >
            <Trash2Icon className="size-4" />
            <span className="sm:hidden">
              {t("features.finance.topupPolicy.removeTier", {
                defaultValue: "حذف لیگ",
              })}
            </span>
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={tiers.length >= MAX_TIERS}
        onClick={() =>
          onChange([...tiers, { fromUsdmicro: "", discountPercent: "" }])
        }
      >
        <PlusIcon className="size-4" />
        {t("features.finance.topupPolicy.addTier", {
          defaultValue: "افزودن لیگ",
        })}
      </Button>
    </div>
  );
}
