import { AREA_HUES } from "@/lib/area-hues";
import { useState, useId } from "react";
import { LoaderCircleIcon, PercentIcon } from "@animateicons/react/lucide";

import { DetailPageLayout } from "@/components/custom/detail-page-layout";
import { Button } from "@perpix/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@perpix/ui/components/card";
import { Input } from "@perpix/ui/components/input";
import { UsdmicroInputHint } from "@/components/custom/usdmicro-amount";
import { useAppTranslate } from "@/hooks";
import { useSaveTopupPolicy, useTopupPolicy } from "../hooks/use-topup-policy";
import {
  formToBody,
  policyToForm,
  validateTopupPolicyForm,
  type TopupPolicy,
  type TopupPolicyError,
  type TopupPolicyForm,
} from "../model/topup-policy-form";
import { TopupTiersEditor } from "./topup-tiers-editor";
import { UsdmicroInput } from "@/components/custom/usdmicro-input";

const ERROR_TEXT: Record<TopupPolicyError, string> = {
  profit: "درصد سود باید یک عدد صحیح بین ۰ تا ۱۰۰۰ باشد.",
  limits:
    "کف و سقف شارژ باید عدد صحیح میکرودلار باشند؛ کف از صفر بیشتر و سقف برابر یا بیشتر از کف.",
  firstTier: "اولین لیگ باید از ۰ میکرودلار شروع شود.",
  tierOrder: "شروع لیگ‌ها باید عدد صحیح میکرودلار و صعودی باشد.",
  tierDiscount: "تخفیف هر لیگ باید بین ۰ تا ۱۰۰ باشد و از لیگ قبلی کمتر نشود.",
  tierCount: "تعداد لیگ‌ها باید بین ۱ تا ۲۰ باشد.",
};

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: (id: string) => React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="text-footnote font-semibold text-foreground"
      >
        {label}
      </label>
      {children(id)}
      {hint ? (
        <p className="text-caption text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function PolicyForm({ initial }: { initial: TopupPolicyForm }) {
  const { t } = useAppTranslate();
  const [form, setForm] = useState(initial);
  const save = useSaveTopupPolicy();
  const errors = validateTopupPolicyForm(form);
  const set = (patch: Partial<TopupPolicyForm>) =>
    setForm((current) => ({ ...current, ...patch }));

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (errors.length === 0) save.mutate(formToBody(form));
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle as="h2">
            {t("features.finance.topupPolicy.limitsTitle", {
              defaultValue: "سود و بازهٔ مجاز شارژ",
            })}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Field
            label={t("features.finance.topupPolicy.profit", {
              defaultValue: "سود ما روی شارژ (٪)",
            })}
          >
            {(id) => (
              <Input
                id={id}
                dir="ltr"
                inputMode="numeric"
                value={form.profitPercent}
                onChange={(e) => set({ profitPercent: e.target.value })}
              />
            )}
          </Field>
          <Field
            label={t("features.finance.topupPolicy.min", {
              defaultValue: "کف شارژ (میکرودلار)",
            })}
          >
            {(id) => (
              <>
                <UsdmicroInput
                  id={id}
                  value={form.minUsdmicro}
                  onValueChange={(v) => set({ minUsdmicro: v })}
                />
                <UsdmicroInputHint value={form.minUsdmicro} />
              </>
            )}
          </Field>
          <Field
            label={t("features.finance.topupPolicy.max", {
              defaultValue: "سقف شارژ (میکرودلار)",
            })}
          >
            {(id) => (
              <>
                <UsdmicroInput
                  id={id}
                  value={form.maxUsdmicro}
                  onValueChange={(v) => set({ maxUsdmicro: v })}
                />
                <UsdmicroInputHint value={form.maxUsdmicro} />
              </>
            )}
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">
            {t("features.finance.topupPolicy.tiersTitle", {
              defaultValue: "لیگ‌های تخفیف",
            })}
          </CardTitle>
          <p className="text-footnote leading-relaxed text-muted-foreground">
            {t("features.finance.topupPolicy.tiersHint", {
              defaultValue:
                "تخفیف هر لیگ درصدی از خودِ سود ماست: با سود ۲۰٪ و تخفیف ۲۵٪، سود ما ۱۵٪ می‌شود. تخفیف ۱۰۰٪ یعنی هیچ سودی گرفته نمی‌شود.",
            })}
          </p>
        </CardHeader>
        <CardContent>
          <TopupTiersEditor
            tiers={form.tiers}
            profitPercent={form.profitPercent}
            onChange={(tiers) => set({ tiers })}
          />
        </CardContent>
      </Card>

      {errors.length > 0 ? (
        <ul className="space-y-1 text-footnote text-destructive" role="alert">
          {errors.map((error) => (
            <li key={error}>{ERROR_TEXT[error]}</li>
          ))}
        </ul>
      ) : null}
      <Button
        variant="tinted"
        type="submit"
        disabled={errors.length > 0 || save.isPending}
      >
        {save.isPending ? (
          <LoaderCircleIcon className="size-4 animate-spin" />
        ) : null}
        {t("features.finance.topupPolicy.save", {
          defaultValue: "ذخیرهٔ تنظیمات",
        })}
      </Button>
    </form>
  );
}

export function TopupPolicyPage() {
  const { t } = useAppTranslate();
  const { data, isPending, isError, refetch } = useTopupPolicy();

  return (
    <DetailPageLayout
      icon={<PercentIcon />}
      hue={AREA_HUES.finance}
      breadcrumbs={[
        { label: t("features.finance.menuTitle", { defaultValue: "مالی" }) },
        {
          label: t("features.finance.topupPolicy.menuTitle", {
            defaultValue: "تنظیمات شارژ کیف پول",
          }),
        },
      ]}
      title={
        <div className="flex items-center gap-2">
          <span>
            {t("features.finance.topupPolicy.menuTitle", {
              defaultValue: "تنظیمات شارژ کیف پول",
            })}
          </span>
        </div>
      }
      isLoading={isPending}
      isError={isError}
      onRetry={() => void refetch()}
    >
      {data ? (
        // Query data is a deep mapped type; narrow it to the schema type.
        <PolicyForm initial={policyToForm(data as TopupPolicy)} />
      ) : null}
    </DetailPageLayout>
  );
}
