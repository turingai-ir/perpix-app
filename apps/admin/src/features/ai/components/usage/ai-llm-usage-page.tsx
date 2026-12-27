import { AREA_HUES } from "@/lib/area-hues";
import { useState } from "react";
import { PageHeader } from "@perpix/ui/components/page-header";
import { SelectField } from "@perpix/ui/components/select";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { useAppTranslate } from "@/hooks";
import { formatUsdmicro, USDMICRO_UNIT_LABEL } from "@/utils";
import { useAiLlmUsage, type AiLlmUsage } from "../../hooks/use-ai-llm-usage";

type ModelRow = AiLlmUsage["models"][number];
type ProviderRow = AiLlmUsage["providers"][number];
type UserRow = AiLlmUsage["top_users"][number];

const count = (value: number) => value.toLocaleString("fa-IR");

function column<T>(
  id: string,
  header: string,
  cell: (item: T) => React.ReactNode,
): DataTableColumn<T> {
  return { id, header, cell };
}

export function AiLlmUsagePage() {
  const { t } = useAppTranslate();
  const [days, setDays] = useState(30);
  const { report, isLoading, isError, refetch } = useAiLlmUsage(days);
  const label = (key: string, defaultValue: string) =>
    t(`features.ai.llmUsage.${key}`, { defaultValue });

  const charged = label("charged", "کسرشده از کاربر");
  const upstream = label("upstream", "هزینهٔ ارائه‌دهنده");
  const requests = label("requests", "درخواست");
  const state = {
    isLoading,
    isError,
    errorMessage: label(
      "error",
      "گزارش بارگذاری نشد. فقط سوپرادمین به آن دسترسی دارد.",
    ),
    onRetry: () => void refetch(),
  };

  const models = report?.models ?? [];
  const totals = [
    [requests, count(models.reduce((sum, m) => sum + m.requests, 0))],
    [
      charged,
      formatUsdmicro(models.reduce((sum, m) => sum + m.charged_usdmicro, 0)),
    ],
    [
      upstream,
      formatUsdmicro(
        models.reduce((sum, m) => sum + m.upstream_cost_usdmicro, 0),
      ),
    ],
    [
      label("loss", "ضرر"),
      formatUsdmicro(models.reduce((sum, m) => sum + m.loss_usdmicro, 0)),
    ],
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        title={label("title", "مصرف API مدل‌های زبانی")}
        hue={AREA_HUES.ai}
        description={
          <>
            {label("unit", "مبالغ به")} {USDMICRO_UNIT_LABEL}
          </>
        }
        actions={
          <>
            <SelectField
              aria-label="بازه زمانی"
              value={String(days)}
              onValueChange={(value) => {
                if (value) setDays(Number(value));
              }}
              options={[7, 30, 90].map((value) => ({
                value: String(value),
                label: `${count(value)} ${label("days", "روز اخیر")}`,
              }))}
            />
          </>
        }
      />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {totals.map(([name, value]) => (
          <div key={name} className="min-w-0 rounded-control border p-3 sm:p-4">
            <dt className="text-footnote text-muted-foreground">{name}</dt>
            <dd className="text-headline font-bold break-words tabular-nums sm:text-title-3">
              {report ? value : "—"}
            </dd>
          </div>
        ))}
      </dl>

      <DataTable<ModelRow>
        {...state}
        data={models}
        keyExtractor={(row) => row.model_name}
        columns={[
          column("model", label("model", "مدل"), (row) => (
            <code dir="ltr">{row.model_name}</code>
          )),
          column("requests", requests, (row) => count(row.requests)),
          column("unanswered", label("unanswered", "بی‌پاسخ"), (row) =>
            count(row.unanswered),
          ),
          column("input", label("inputTokens", "توکن ورودی"), (row) =>
            count(row.input_tokens),
          ),
          column("output", label("outputTokens", "توکن خروجی"), (row) =>
            count(row.output_tokens),
          ),
          column("charged", charged, (row) =>
            formatUsdmicro(row.charged_usdmicro),
          ),
          column("upstream", upstream, (row) =>
            formatUsdmicro(row.upstream_cost_usdmicro),
          ),
          column("loss", label("loss", "ضرر"), (row) =>
            formatUsdmicro(row.loss_usdmicro),
          ),
        ]}
      />

      <h2 className="text-body font-bold">
        {label("providers", "به تفکیک ارائه‌دهنده (برای تطبیق با صورت‌حساب)")}
      </h2>
      <DataTable<ProviderRow>
        {...state}
        data={report?.providers}
        keyExtractor={(row) => row.provider_name ?? "removed"}
        columns={[
          column(
            "provider",
            label("provider", "ارائه‌دهنده"),
            (row) => row.provider_name ?? label("removed", "حذف‌شده"),
          ),
          column("requests", requests, (row) => count(row.requests)),
          column("charged", charged, (row) =>
            formatUsdmicro(row.charged_usdmicro),
          ),
          column("upstream", upstream, (row) =>
            formatUsdmicro(row.upstream_cost_usdmicro),
          ),
        ]}
      />

      <h2 className="text-body font-bold">
        {label("topUsers", "پرمصرف‌ترین کاربران")}
      </h2>
      <DataTable<UserRow>
        {...state}
        data={report?.top_users}
        keyExtractor={(row) => String(row.user_id)}
        columns={[
          column("user", label("userId", "شناسهٔ کاربر"), (row) =>
            String(row.user_id),
          ),
          column("requests", requests, (row) => count(row.requests)),
          column("charged", charged, (row) =>
            formatUsdmicro(row.charged_usdmicro),
          ),
        ]}
      />
    </div>
  );
}
