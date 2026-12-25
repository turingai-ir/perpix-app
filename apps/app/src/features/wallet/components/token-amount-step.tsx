import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CircleAlertIcon,
  InfoIcon,
  LoaderCircleIcon,
  WalletCardsIcon,
} from "@animateicons/react/lucide";
import { NumericFormat } from "react-number-format";
import z from "zod";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Input } from "@perpix/ui/components/input";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatLocalizedNumber } from "@/shared/utils";
import { TopupDiscountHint } from "./topup-discount-hint";
import {
  WalletChargeDescription,
  WalletChargeTitle,
} from "./wallet-charge-surface";

const PRESET_AMOUNTS = [500, 2_000, 5_000, 10_000] as const;

type TopupTier = {
  from_amount_usdmicro: number;
  discount_percent: number;
};

type TokenAmountStepProps = {
  balance: string;
  /** The charge range the server allows, in micro-USD. */
  limits: { minUsdmicro: number; maxUsdmicro: number };
  tiers?: readonly TopupTier[];
  initialAmount: string;
  isError: boolean;
  isPending: boolean;
  /** Explains why the user was sent here (e.g. not enough balance). */
  notice?: string;
  onRetry: () => void;
  onSubmit: (amount: string) => Promise<void>;
};

function tierDiscountForTokens(
  amountTokens: number,
  tiers?: readonly TopupTier[],
): number {
  if (!tiers?.length) return 0;
  const amountUsdmicro = amountTokens * 1000;
  let best = 0;
  for (const tier of tiers) {
    if (
      amountUsdmicro >= tier.from_amount_usdmicro &&
      tier.discount_percent > best
    ) {
      best = tier.discount_percent;
    }
  }
  return best;
}

export function TokenAmountStep(props: TokenAmountStepProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const minTokens = Math.ceil(props.limits.minUsdmicro / 1000);
  const maxTokens = Math.floor(props.limits.maxUsdmicro / 1000);
  const range = {
    min: formatLocalizedNumber({ value: minTokens }),
    max: formatLocalizedNumber({ value: maxTokens }),
  };
  const schema = z.object({
    amount: z.string().refine(
      (value) => {
        const amount = Number(value);
        return (
          Number.isInteger(amount) && amount >= minTokens && amount <= maxTokens
        );
      },
      t("pages.app.layout.sidebar.balanceCard.chargeWallet.amountError", range),
    ),
  });
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { amount: props.initialAmount },
    mode: "onBlur",
  });
  const selectedAmount = useWatch({ control: form.control, name: "amount" });

  return (
    <Form {...form}>
      <form
        className="space-y-6"
        onSubmit={form.handleSubmit(({ amount }) => props.onSubmit(amount))}
      >
        <header className="pe-12">
          <div className="mb-4 flex size-touch items-center justify-center rounded-2xl bg-primary/12 text-primary">
            <WalletCardsIcon aria-hidden="true" className="size-5" />
          </div>
          <WalletChargeTitle className="text-xl font-semibold">
            {t("pages.app.layout.sidebar.balanceCard.chargeWallet.title")}
          </WalletChargeTitle>
          <WalletChargeDescription className="mt-2 leading-6">
            {t(
              "pages.app.layout.sidebar.balanceCard.chargeWallet.amountDescription",
            )}
          </WalletChargeDescription>
        </header>
        {props.notice ? (
          <Alert
            icon={<InfoIcon aria-hidden="true" />}
            data-wallet-charge-notice
          >
            <AlertDescription>{props.notice}</AlertDescription>
          </Alert>
        ) : null}
        <div className="rounded-2xl border bg-muted/30 px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            {t(
              "pages.app.layout.sidebar.balanceCard.chargeWallet.currentBalance",
            )}
          </span>{" "}
          <strong className="text-foreground tabular-nums">
            {props.balance} {t("common.token")}
          </strong>
        </div>
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {t(
                  "pages.app.layout.sidebar.balanceCard.chargeWallet.amountLabel",
                )}
              </FormLabel>
              <FormControl>
                <NumericFormat
                  customInput={Input}
                  disabled={field.disabled}
                  dir="ltr"
                  getInputRef={field.ref}
                  inputMode="numeric"
                  name={field.name}
                  onBlur={field.onBlur}
                  thousandSeparator=","
                  autoComplete="off"
                  className="h-12 px-4 text-base! tabular-nums"
                  onValueChange={({ value }) => field.onChange(value)}
                  value={field.value}
                  valueIsNumericString
                />
              </FormControl>
              <p className="text-xs text-muted-foreground">
                {t(
                  "pages.app.layout.sidebar.balanceCard.chargeWallet.amountHelper",
                  range,
                )}
              </p>
              <TopupDiscountHint
                amount={field.value}
                minUsdmicro={props.limits.minUsdmicro}
                maxUsdmicro={props.limits.maxUsdmicro}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PRESET_AMOUNTS.filter(
            (amount) => amount >= minTokens && amount <= maxTokens,
          ).map((amount) => {
            const discount = tierDiscountForTokens(amount, props.tiers);
            return (
              <Button
                key={amount}
                type="button"
                variant={
                  selectedAmount === String(amount) ? "tinted" : "outline"
                }
                className="relative flex h-auto min-h-touch flex-col gap-0.5 py-2 transition-transform duration-150 active:scale-[0.97]"
                onClick={() =>
                  form.setValue("amount", String(amount), {
                    shouldValidate: true,
                  })
                }
              >
                <span className="tabular-nums">
                  {formatLocalizedNumber({ value: amount })} {t("common.token")}
                </span>
                {discount > 0 ? (
                  <Badge variant="success" size="sm">
                    {formatLocalizedNumber({ value: discount })}٪
                  </Badge>
                ) : null}
              </Button>
            );
          })}
        </div>
        {props.isError ? (
          <div
            role="alert"
            className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-destructive"
          >
            <CircleAlertIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <div>
              <p className="font-medium">
                {t(
                  "pages.app.layout.sidebar.balanceCard.chargeWallet.errorTitle",
                )}
              </p>
              <button
                type="submit"
                className="mt-1 underline underline-offset-4"
                onClick={props.onRetry}
              >
                {t("pages.app.layout.sidebar.balanceCard.chargeWallet.retry")}
              </button>
            </div>
          </div>
        ) : null}
        <Button
          variant="brand"
          type="submit"
          className="h-touch w-full text-sm font-semibold transition-transform duration-150 active:scale-[0.98]"
          disabled={props.isPending}
        >
          {props.isPending ? (
            <>
              <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
              {t("pages.app.layout.sidebar.balanceCard.chargeWallet.loading")}
            </>
          ) : (
            t("pages.app.layout.sidebar.balanceCard.chargeWallet.reviewAction")
          )}
        </Button>
      </form>
    </Form>
  );
}
