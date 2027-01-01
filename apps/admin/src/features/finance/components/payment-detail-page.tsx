import { AREA_HUES } from "@/lib/area-hues";
import { Button } from "@perpix/ui/components/button";
import { useState } from "react";
import { useParams, Link } from "react-router";
import {
  CreditCardIcon,
  UserIcon,
  CalendarIcon,
  ClockIcon,
  KeyRoundIcon,
  CheckIcon,
  CopyIcon,
  ReceiptIcon,
  DollarSignIcon,
  TagIcon,
  CircleCheckIcon,
  CircleXIcon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";
import { usePaymentDetail } from "../hooks/use-payment-detail";
import { PaymentReviewCard } from "./payment-review-card";
import { DetailPageLayout } from "@/components/custom/detail-page-layout";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@perpix/ui/components/card";
import { Badge } from "@perpix/ui/components/badge";
import { useAppTranslate } from "@/hooks";
import { UsdmicroAmount } from "@/components/custom/usdmicro-amount";

const faNumber = (val: number) => new Intl.NumberFormat("fa-IR").format(val);

const formatDate = (isoString?: string | null) => {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

export function PaymentDetailPage() {
  const { t } = useAppTranslate();
  const { paymentUuid = "" } = useParams<{ paymentUuid: string }>();
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const {
    data: payment,
    isPending,
    isError,
    error,
    refetch,
  } = usePaymentDetail(paymentUuid);

  const handleCopy = (field: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "SUCCEEDED":
        return (
          <Badge size="sm" variant="success">
            <CircleCheckIcon className="size-3" />
            {t("features.finance.payments.statusLabels.SUCCEEDED", {
              defaultValue: "پرداخت موفق",
            })}
          </Badge>
        );
      case "FAILED":
        return (
          <Badge size="sm" variant="destructive">
            <CircleXIcon className="size-3" />
            {t("features.finance.payments.statusLabels.FAILED", {
              defaultValue: "پرداخت ناموفق",
            })}
          </Badge>
        );
      case "PENDING":
      case "PROCESSING":
        return (
          <Badge size="sm" variant="warning">
            <ClockIcon className="size-3" />
            {t(`features.finance.payments.statusLabels.${status}`, {
              defaultValue:
                status === "PENDING" ? "در انتظار نتیجه" : "در حال پردازش",
            })}
          </Badge>
        );
      case "REQUIRES_REVIEW":
        return (
          <Badge size="sm" variant="info">
            <TriangleAlertIcon className="size-3" />
            {t("features.finance.payments.statusLabels.REQUIRES_REVIEW", {
              defaultValue: "نیازمند بررسی",
            })}
          </Badge>
        );
      default:
        return (
          <Badge size="sm" variant="default">
            {t(`features.finance.payments.statusLabels.${status}`, {
              defaultValue: status,
            })}
          </Badge>
        );
    }
  };

  return (
    <DetailPageLayout
      icon={<CreditCardIcon />}
      hue={AREA_HUES.finance}
      breadcrumbs={[
        {
          label: t("features.finance.menuTitle", { defaultValue: "مالی" }),
        },
        {
          label: t("features.finance.payments.title", {
            defaultValue: "پرداخت‌ها",
          }),
          href: "/finance/payments",
        },
        {
          label: paymentUuid.slice(0, 8),
        },
      ]}
      backHref="/finance/payments"
      backLabel={t("features.finance.payments.backToList", {
        defaultValue: "بازگشت به لیست پرداخت‌ها",
      })}
      title={
        <div className="flex items-center gap-2">
          <span>
            {t("features.finance.payments.detailTitle", {
              defaultValue: "جزئیات تراکنش پرداخت",
            })}
          </span>
        </div>
      }
      subtitle={payment?.uuid}
      isLoading={isPending}
      isError={isError}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => {
        void refetch();
      }}
      badges={
        payment && (
          <div className="flex flex-wrap items-center gap-2">
            {renderStatusBadge(payment.financial_status)}
            <Badge size="sm" variant="subtle">
              {t(
                `features.finance.payments.targetLabels.${payment.target_type}`,
                {
                  defaultValue:
                    payment.target_type === "wallet_topup"
                      ? "شارژ کیف پول"
                      : payment.target_type === "subscription"
                        ? "اشتراک"
                        : payment.target_type,
                },
              )}
            </Badge>
            <Badge size="sm" variant="outline">
              {t(
                `features.finance.payments.fulfillmentLabels.${payment.fulfillment_status}`,
                {
                  defaultValue: payment.fulfillment_status,
                },
              )}
            </Badge>
          </div>
        )
      }
    >
      {payment && (
        <div className="space-y-6">
          <PaymentReviewCard payment={payment} />
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ReceiptIcon className="size-4 text-primary" />
                {t("features.finance.payments.infoCardTitle", {
                  defaultValue: "اطلاعات مالی و بانکی",
                })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Total IRR */}
                <div className="space-y-1">
                  <span className="text-footnote text-muted-foreground">
                    {t("features.finance.payments.totalIrr", {
                      defaultValue: "مبلغ نهایی (ریال)",
                    })}
                  </span>
                  <p className="text-title-3 font-bold text-foreground tabular-nums">
                    {faNumber(payment.total_irr)}{" "}
                    <span className="text-footnote font-normal text-muted-foreground">
                      {t("common.rial", { defaultValue: "ریال" })}
                    </span>
                  </p>
                </div>

                {/* Total USDmicro */}
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    <DollarSignIcon className="size-3" />
                    {t("features.finance.payments.totalUsdmicro", {
                      defaultValue: "معادل (میکرودلار)",
                    })}
                  </span>
                  <p>
                    <UsdmicroAmount
                      value={payment.total_usdmicro}
                      amountClassName="text-foreground text-title-3 font-bold"
                    />
                  </p>
                </div>

                {/* UserIcon Link */}
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    <UserIcon className="size-3" />
                    {t("features.finance.payments.user", {
                      defaultValue: "کاربر پرداخت‌کننده",
                    })}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/users/${payment.user_uuid}`}
                      className="font-mono text-body text-primary hover:underline"
                    >
                      {payment.user_uuid.slice(0, 8)}…
                      {payment.user_uuid.slice(-4)}
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={() => handleCopy("user_uuid", payment.user_uuid)}
                      aria-label="کپی شناسه کاربر"
                    >
                      {copiedField === "user_uuid" ? (
                        <CheckIcon className="text-success" />
                      ) : (
                        <CopyIcon />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Target Type */}
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    <TagIcon className="size-3" />
                    {t("features.finance.payments.targetType", {
                      defaultValue: "هدف پرداخت",
                    })}
                  </span>
                  <p className="text-body font-medium text-foreground">
                    {t(
                      `features.finance.payments.targetLabels.${payment.target_type}`,
                      {
                        defaultValue: payment.target_type,
                      },
                    )}
                  </p>
                </div>

                {/* Target ID */}
                <div className="space-y-1">
                  <span className="text-footnote text-muted-foreground">
                    {t("features.finance.payments.targetId", {
                      defaultValue: "شناسه هدف (Target ID)",
                    })}
                  </span>
                  <p
                    dir="ltr"
                    className="min-w-0 truncate text-start font-mono text-footnote text-muted-foreground"
                  >
                    {payment.target_id}
                  </p>
                </div>

                {/* Payment UUID */}
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    <KeyRoundIcon className="size-3" />
                    {t("features.finance.payments.paymentUuid", {
                      defaultValue: "شناسه پرداخت (UUID)",
                    })}
                  </span>
                  <div className="flex items-center gap-2">
                    <p
                      dir="ltr"
                      className="min-w-0 truncate font-mono text-footnote text-muted-foreground"
                    >
                      {payment.uuid}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={() => handleCopy("uuid", payment.uuid)}
                      aria-label="کپی شناسه پرداخت"
                    >
                      {copiedField === "uuid" ? (
                        <CheckIcon className="text-success" />
                      ) : (
                        <CopyIcon />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Created At */}
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    <CalendarIcon className="size-3" />
                    {t("features.finance.payments.createdAt", {
                      defaultValue: "تاریخ ایجاد تراکنش",
                    })}
                  </span>
                  <p className="text-body text-foreground">
                    {formatDate(payment.created_at)}
                  </p>
                </div>

                {/* Expires At */}
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    <ClockIcon className="size-3" />
                    {t("features.finance.payments.expiresAt", {
                      defaultValue: "مهلت انقضای تراکنش",
                    })}
                  </span>
                  <p className="text-body text-foreground">
                    {formatDate(payment.expires_at)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </DetailPageLayout>
  );
}
