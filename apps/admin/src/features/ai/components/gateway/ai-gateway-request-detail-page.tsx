import { AREA_HUES } from "@/lib/area-hues";
import { useParams, Link } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  CpuIcon,
  UserIcon,
  CalendarIcon,
  CoinsIcon,
  WalletIcon,
  RefreshCwIcon,
} from "@animateicons/react/lucide";
import { useAiGatewayRequestDetail } from "../../hooks/use-ai-gateway-request-detail";
import { isStuckGeneration } from "../../model/stuck-generation";
import { DetailPageLayout } from "@/components/custom/detail-page-layout";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@perpix/ui/components/card";
import { useAppTranslate } from "@/hooks";
import { UsdmicroAmount } from "@/components/custom/usdmicro-amount";
import { GenerationStatusBadge } from "./generation-status-badge";
import { GenerationManualActions } from "./generation-manual-actions";

const REVIEW_REASON_LABELS = {
  COST_UNRESOLVED: "هزینهٔ واقعی مشخص نیست",
  RESULT_UNREADABLE: "نتیجهٔ ارائه‌دهنده قابل خواندن نیست",
} as const;

function formatDate(value: string | null | undefined) {
  return value ? new Date(value).toLocaleString("fa-IR") : "-";
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <span className="block text-footnote text-muted-foreground">{label}</span>
      <div className="text-footnote">{children}</div>
    </div>
  );
}

export function AiGatewayRequestDetailPage() {
  const { t } = useAppTranslate();
  const { requestUuid = "" } = useParams<{ requestUuid: string }>();

  const { generation, isLoading, error, refetch } =
    useAiGatewayRequestDetail(requestUuid);

  return (
    <DetailPageLayout
      icon={<CpuIcon />}
      hue={AREA_HUES.ai}
      breadcrumbs={[
        {
          label: t("features.ai.gateway.menuTitle", {
            defaultValue: "درخواست‌های Gateway",
          }),
          href: "/ai/gateway-requests",
        },
        {
          label: generation?.uuid || requestUuid.slice(0, 8),
        },
      ]}
      title={t("features.ai.gateway.detailTitle", {
        defaultValue: "جزئیات درخواست AI Gateway",
      })}
      subtitle={generation?.uuid}
      isLoading={isLoading}
      isError={Boolean(error)}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => void refetch()}
      actions={
        <Button variant="outline" onClick={() => void refetch()}>
          <RefreshCwIcon className="size-4" />
          {t("common.refresh", { defaultValue: "بارگذاری مجدد" })}
        </Button>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CpuIcon className="size-4 text-primary" />
                {t("features.ai.gateway.overview", {
                  defaultValue: "اطلاعات کلی درخواست",
                })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label={t("features.ai.gateway.user", {
                    defaultValue: "کاربر",
                  })}
                >
                  {generation?.user_uuid ? (
                    <Link
                      to={`/users/${generation.user_uuid}`}
                      {...iconAnimationProps()}
                      className="inline-flex max-w-full min-w-0 items-center gap-2 font-mono font-semibold break-all text-primary hover:underline"
                    >
                      <UserIcon className="size-4 shrink-0" />
                      <span className="min-w-0 break-all">
                        {generation.user_uuid}
                      </span>
                    </Link>
                  ) : (
                    "-"
                  )}
                </Field>

                <Field
                  label={t("features.ai.gateway.status", {
                    defaultValue: "وضعیت درخواست",
                  })}
                >
                  {generation ? (
                    <GenerationStatusBadge status={generation.status} />
                  ) : (
                    "-"
                  )}
                </Field>

                <Field label="مدل">
                  {generation?.model_name || generation?.model_uuid || "-"}
                </Field>

                <Field label="ارائه‌دهنده">
                  {generation?.provider_name ||
                    generation?.provider_uuid ||
                    "-"}
                </Field>

                <Field
                  label={t("features.ai.gateway.retries", {
                    defaultValue: "تعداد تلاش‌ها",
                  })}
                >
                  <span className="font-mono">{generation?.attempts ?? 0}</span>
                </Field>

                <Field label="خواندن ناموفق نتیجه (پشت‌سرهم)">
                  <span className="font-mono">
                    {generation?.unreadable_polls ?? 0}
                  </span>
                </Field>

                <Field label="شناسهٔ وظیفهٔ ارائه‌دهنده">
                  {generation?.has_external_task ? "ثبت شده" : "ثبت نشده"}
                </Field>

                <Field label="اجرای بعدی">
                  <span dir="ltr">{formatDate(generation?.next_run_at)}</span>
                </Field>

                <Field label="علت بررسی">
                  {generation?.review_reason ? (
                    <Badge
                      size="sm"
                      variant="outline"
                      className="border-warning text-warning"
                    >
                      {REVIEW_REASON_LABELS[generation.review_reason]}
                    </Badge>
                  ) : (
                    "-"
                  )}
                </Field>

                <Field
                  label={t("features.ai.gateway.createdAt", {
                    defaultValue: "زمان ایجاد",
                  })}
                >
                  <span className="inline-flex items-center gap-2" dir="ltr">
                    <CalendarIcon className="size-4" />
                    {formatDate(generation?.created_at)}
                  </span>
                </Field>
              </div>

              {generation?.last_error && (
                <pre
                  className="mt-4 max-h-48 overflow-auto rounded-control bg-night p-3 font-mono text-footnote text-night-foreground"
                  dir="ltr"
                >
                  {generation.last_error}
                </pre>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            {generation?.status === "NEEDS_REVIEW" && (
              <GenerationManualActions
                generationUuid={generation.uuid}
                reviewReason={generation.review_reason}
                onDone={() => void refetch()}
              />
            )}
            {generation && isStuckGeneration(generation) && (
              <GenerationManualActions
                isStuck
                generationUuid={generation.uuid}
                reviewReason={null}
                onDone={() => void refetch()}
              />
            )}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CoinsIcon className="size-4 text-success" />
                  {t("features.ai.gateway.costs", { defaultValue: "هزینه" })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-control border bg-muted/30 p-3">
                  <span className="block text-footnote text-muted-foreground">
                    هزینه واقعی (Actual Cost):
                  </span>
                  <UsdmicroAmount
                    value={generation?.actual_cost_usdmicro}
                    amountClassName="text-title-3 font-bold text-success"
                  />
                </div>
                <div className="rounded-control border bg-muted/30 p-3">
                  <span className="block text-footnote text-muted-foreground">
                    هزینه تخمینی (Estimated Cost):
                  </span>
                  <UsdmicroAmount
                    value={generation?.estimated_cost_usdmicro}
                    amountClassName="text-body font-semibold"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <WalletIcon className="size-4" />
                  رزرو کیف پول
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Field label="وضعیت رزرو">
                  {generation?.reservation_status || "-"}
                </Field>
                <Field label="مبلغ رزروشده">
                  <UsdmicroAmount value={generation?.reserved_usdmicro} />
                </Field>
                <Field label="علت آزادسازی">
                  {generation?.release_reason || "-"}
                </Field>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DetailPageLayout>
  );
}
