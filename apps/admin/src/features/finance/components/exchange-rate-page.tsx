import { AREA_HUES } from "@/lib/area-hues";
import { useMemo, useState } from "react";
import {
  DollarSignIcon,
  RefreshCwIcon,
  TrendingUpIcon,
  ArrowRightLeftIcon,
  CreditCardIcon,
  WalletIcon,
  ClockIcon,
  CircleCheckIcon,
  LoaderCircleIcon,
  CalendarIcon,
  LayersIcon,
} from "@animateicons/react/lucide";
import { useExchangeRate } from "../hooks/use-exchange-rate";
import { useFinanceActions } from "../hooks/use-finance-actions";
import { useFinanceReports } from "../hooks/use-finance-reports";
import { PageHeader } from "@perpix/ui/components/page-header";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@perpix/ui/components/card";
import { Button } from "@perpix/ui/components/button";
import { Badge } from "@perpix/ui/components/badge";
import { SelectField } from "@perpix/ui/components/select";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@perpix/ui/components/table";
import { useAppTranslate } from "@/hooks";
import type { components } from "@/services/api/api";
import { UsdmicroAmount } from "@/components/custom/usdmicro-amount";
import {
  USDMICRO_PER_TOKEN,
  formatTokensFromUsdmicro,
  formatUsdmicro,
  parseUsdmicro,
} from "@/utils/usdmicro";
import { UsdmicroInput } from "@/components/custom/usdmicro-input";

type ReportBucket = components["schemas"]["AdminReportBucket"];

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

export function ExchangeRatePage() {
  const { t } = useAppTranslate();
  const {
    data: exchangeRate,
    isPending: isRateLoading,
    refetch: refetchRate,
  } = useExchangeRate();
  const { refreshExchangeRate, isRefreshingRate } = useFinanceActions();

  // Quick Calculator state
  const [calcUsdmicro, setCalcUsdmicro] = useState("1000000");

  // Report range filter: days
  const [daysRange, setDaysRange] = useState("30");
  const [reportTab, setReportTab] = useState<
    "payments" | "wallets" | "balances"
  >("payments");

  const dateFilter = useMemo(() => {
    if (daysRange === "all") return {};
    const days = parseInt(daysRange, 10);
    const d = new Date();
    d.setDate(d.getDate() - days);
    return { created_from: d.toISOString() };
  }, [daysRange]);

  const {
    paymentDaily,
    paymentStatuses,
    walletDaily,
    walletSources,
    walletDirections,
    walletBalances,
  } = useFinanceReports(dateFilter);

  const rateValue = exchangeRate?.value ? parseFloat(exchangeRate.value) : 0;
  const parsedCalcUsdmicro = parseUsdmicro(calcUsdmicro) ?? 0;
  const calculatedIrr = Math.round(
    (parsedCalcUsdmicro * rateValue) / 1_000_000,
  );
  const calculatedToman = Math.round(calculatedIrr / 10);

  const handleRefresh = async () => {
    try {
      await refreshExchangeRate();
      void refetchRate();
    } catch {
      // toast is already handled in hook
    }
  };

  const translateKey = (key: string) => {
    switch (key) {
      case "SUCCEEDED":
        return t("features.finance.payments.statusLabels.SUCCEEDED", {
          defaultValue: "موفق",
        });
      case "FAILED":
        return t("features.finance.payments.statusLabels.FAILED", {
          defaultValue: "ناموفق",
        });
      case "PENDING":
        return t("features.finance.payments.statusLabels.PENDING", {
          defaultValue: "در انتظار",
        });
      case "EXPIRED":
        return t("features.finance.payments.statusLabels.EXPIRED", {
          defaultValue: "منقضی شده",
        });
      case "CREDIT":
        return t("features.finance.transactions.directionLabels.CREDIT", {
          defaultValue: "افزایش اعتبار (واریز)",
        });
      case "DEBIT":
        return t("features.finance.transactions.directionLabels.DEBIT", {
          defaultValue: "کسر اعتبار (برداشت)",
        });
      case "ADMIN_CHARGE":
        return t("features.finance.transactions.sourceLabels.ADMIN_CHARGE", {
          defaultValue: "شارژ دستی مدیر",
        });
      case "PAYMENT":
        return t("features.finance.transactions.sourceLabels.PAYMENT", {
          defaultValue: "درگاه بانکی",
        });
      case "TASK_USAGE":
        return t("features.finance.transactions.sourceLabels.TASK_USAGE", {
          defaultValue: "مصرف هوش مصنوعی",
        });
      case "SUBSCRIPTION":
        return t("features.finance.transactions.sourceLabels.SUBSCRIPTION", {
          defaultValue: "خرید بسته اشتراکی",
        });
      case "REFUND":
        return t("features.finance.transactions.sourceLabels.REFUND", {
          defaultValue: "استرداد وجه",
        });
      default:
        return key;
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Top Header */}
      <PageHeader
        title={
          <>
            {t("features.finance.exchangeRate.title", {
              defaultValue: "نرخ ارز و گزارش‌های مالی",
            })}
          </>
        }
        icon={<TrendingUpIcon />}
        hue={AREA_HUES.finance}
        description={t("features.finance.exchangeRate.description", {
          defaultValue:
            "مشاهدهٔ آخرین نرخ برابری ارز، بروزرسانی دستی و شاخص‌های مالی سیستم",
        })}
        actions={
          <Button
            variant="outline"
            disabled={isRefreshingRate || isRateLoading}
            onClick={handleRefresh}
            className="shadow-xs"
          >
            {isRefreshingRate ? (
              <LoaderCircleIcon className="size-4 animate-spin text-primary" />
            ) : (
              <RefreshCwIcon className="size-4 text-primary" />
            )}
            {t("features.finance.exchangeRate.refreshButton", {
              defaultValue: "بروزرسانی نرخ ارز",
            })}
          </Button>
        }
      />

      {/* Currency Rate Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* USD to IRR Card */}
        <Card className="bg-linear-to-bl from-primary/5 via-card to-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-footnote font-semibold text-muted-foreground">
                <DollarSignIcon className="size-4 text-primary" />
                {t("features.finance.exchangeRate.usdToIrr", {
                  defaultValue: "نرخ ۱ دلار آمریکا (USD)",
                })}
              </span>
              <Badge size="sm" variant="success">
                <CircleCheckIcon className="size-3" />
                {t("features.finance.exchangeRate.active", {
                  defaultValue: "فعال",
                })}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {isRateLoading ? (
              <div className="flex items-center gap-2 py-3 text-body text-muted-foreground">
                <LoaderCircleIcon className="size-4 animate-spin" />
                {t("common.table.loading", {
                  defaultValue: "در حال دریافت...",
                })}
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-title-2 font-extrabold text-foreground sm:text-title-1">
                    {rateValue ? faNumber(rateValue) : "—"}
                  </span>
                  <span className="text-body font-semibold text-muted-foreground">
                    ریال
                  </span>
                </div>
                {rateValue > 0 && (
                  <p className="text-footnote text-muted-foreground">
                    معادل{" "}
                    <span className="font-mono font-semibold text-foreground">
                      {faNumber(Math.round(rateValue / 10))}
                    </span>{" "}
                    تومان
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* USD to USDMICRO Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-footnote font-semibold text-muted-foreground">
                <ArrowRightLeftIcon className="size-4 text-primary" />
                {t("features.finance.exchangeRate.unitRatio", {
                  defaultValue: "واحد محاسباتی میکرودلار",
                })}
              </span>
              <Badge size="sm" variant="outline" className="font-mono">
                USDMICRO
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-title-2 font-extrabold text-foreground sm:text-title-1">
                ۱,۰۰۰,۰۰۰
              </span>
              <span className="text-body font-semibold text-muted-foreground">
                میکرودلار / USD
              </span>
            </div>
            <p className="text-footnote text-muted-foreground">
              همهٔ مبالغ پنل به میکرودلار است. هر توکن (واحد اپ کاربر) ={" "}
              <span className="font-mono font-semibold text-foreground">
                {formatUsdmicro(USDMICRO_PER_TOKEN)}
              </span>{" "}
              میکرودلار
            </p>
          </CardContent>
        </Card>

        {/* Last Update Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-footnote font-semibold text-muted-foreground">
                <ClockIcon className="size-4 text-primary" />
                {t("features.finance.exchangeRate.lastUpdate", {
                  defaultValue: "آخرین استعلام و بروزرسانی",
                })}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-title-3 font-bold text-foreground">
              {exchangeRate?.date ? formatDate(exchangeRate.date) : "—"}
            </div>
            <p className="text-footnote text-muted-foreground">
              مبدا:{" "}
              <span className="font-mono font-semibold">
                {exchangeRate?.from_currency || "USD"}
              </span>{" "}
              / مقصد:{" "}
              <span className="font-mono font-semibold">
                {exchangeRate?.to_currency || "IRR"}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Calculator Widget */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRightLeftIcon className="size-4 text-primary" />
            {t("features.finance.exchangeRate.calculatorTitle", {
              defaultValue: "تبدیل و محاسبه‌گر سریع ارز",
            })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <label
                htmlFor="usd-calc-input"
                className="text-footnote font-medium text-muted-foreground"
              >
                {t("features.finance.exchangeRate.amountUsdmicro", {
                  defaultValue: "مبلغ (میکرودلار):",
                })}
              </label>
              <UsdmicroInput
                id="usd-calc-input"
                value={calcUsdmicro}
                onValueChange={(v) => setCalcUsdmicro(v)}
              />
            </div>

            <div className="rounded-control border border-border bg-muted/40 p-3">
              <div className="mb-1 text-footnote text-muted-foreground">
                معادل به ریال:
              </div>
              <div className="truncate font-mono text-headline font-bold text-foreground">
                {rateValue > 0 ? `${faNumber(calculatedIrr)} ریال` : "—"}
              </div>
            </div>

            <div className="rounded-control border border-border bg-muted/40 p-3">
              <div className="mb-1 text-footnote text-muted-foreground">
                معادل به تومان:
              </div>
              <div className="truncate font-mono text-headline font-bold text-foreground">
                {rateValue > 0 ? `${faNumber(calculatedToman)} تومان` : "—"}
              </div>
            </div>

            <div className="rounded-control border border-border bg-muted/40 p-3">
              <div className="mb-1 text-footnote text-muted-foreground">
                معادل توکن (اپ کاربر):
              </div>
              <div className="truncate font-mono text-headline font-bold text-foreground">
                {formatTokensFromUsdmicro(parsedCalcUsdmicro)} توکن
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports Section */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-title-3 font-bold">
              <LayersIcon className="size-5 text-primary" />
              {t("features.finance.reports.title", {
                defaultValue: "گزارش‌های آماری مالی",
              })}
            </h2>
            <p className="mt-1 text-footnote text-muted-foreground">
              {t("features.finance.reports.description", {
                defaultValue:
                  "بررسی حجم و آمار تفکیکی پرداخت‌ها، تراکنش‌ها و موجودی سیستم",
              })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <CalendarIcon className="size-4 text-muted-foreground" />
            <SelectField
              aria-label="بازه زمانی"
              value={daysRange}
              onValueChange={(val) => {
                if (val) setDaysRange(val);
              }}
              options={[
                { value: "1", label: "۲۴ ساعت اخیر" },
                { value: "7", label: "۷ روز گذشته" },
                { value: "30", label: "۳۰ روز گذشته" },
                { value: "90", label: "۹۰ روز گذشته" },
                { value: "all", label: "تمام سوابق" },
              ]}
              className="w-40"

              popupVariant="flat"
            />
          </div>
        </div>

        {/* Report Tab Selector */}
        <div className="admin-scroll-x flex items-center gap-2 overflow-x-auto overscroll-x-contain border-b border-border pb-2">
          <Button
            variant="outline"
            aria-pressed={reportTab === "payments"}
            size="sm"
            onClick={() => setReportTab("payments")}
            className="shrink-0 whitespace-nowrap"
          >
            <CreditCardIcon className="size-4" />
            {t("features.finance.reports.tabs.payments", {
              defaultValue: "گزارش پرداخت‌ها",
            })}
          </Button>
          <Button
            variant="outline"
            aria-pressed={reportTab === "wallets"}
            size="sm"
            onClick={() => setReportTab("wallets")}
            className="shrink-0 whitespace-nowrap"
          >
            <WalletIcon className="size-4" />
            {t("features.finance.reports.tabs.wallets", {
              defaultValue: "تراکنش‌های کیف پول",
            })}
          </Button>
          <Button
            variant="outline"
            aria-pressed={reportTab === "balances"}
            size="sm"
            onClick={() => setReportTab("balances")}
            className="shrink-0 whitespace-nowrap"
          >
            <DollarSignIcon className="size-4" />
            {t("features.finance.reports.tabs.balances", {
              defaultValue: "موجودی‌ها",
            })}
          </Button>
        </div>

        {/* Tab 1: Payments */}
        {reportTab === "payments" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Statuses Breakdown */}
              <ReportBucketTable
                title={t("features.finance.reports.paymentStatusesTitle", {
                  defaultValue: "تفکیک پرداخت‌ها بر اساس وضعیت",
                })}
                keyHeader="وضعیت پرداخت"
                buckets={paymentStatuses.data?.items}
                isLoading={paymentStatuses.isPending}
                translateKey={translateKey}
              />

              {/* Daily Breakdown */}
              <ReportBucketTable
                title={t("features.finance.reports.paymentDailyTitle", {
                  defaultValue: "روند روزانه پرداخت‌ها",
                })}
                keyHeader="تاریخ"
                buckets={paymentDaily.data?.items}
                isLoading={paymentDaily.isPending}
                formatKeyAsDate
              />
            </div>
          </div>
        )}

        {/* Tab 2: Wallets */}
        {reportTab === "wallets" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Sources Breakdown */}
              <ReportBucketTable
                title={t("features.finance.reports.walletSourcesTitle", {
                  defaultValue: "تفکیک تراکنش‌ها بر اساس منبع (Source)",
                })}
                keyHeader="منبع تراکنش"
                buckets={walletSources.data?.items}
                isLoading={walletSources.isPending}
                translateKey={translateKey}
              />

              {/* Directions Breakdown */}
              <ReportBucketTable
                title={t("features.finance.reports.walletDirectionsTitle", {
                  defaultValue: "تفکیک بر اساس جهت (واریز / برداشت)",
                })}
                keyHeader="جهت تراکنش"
                buckets={walletDirections.data?.items}
                isLoading={walletDirections.isPending}
                translateKey={translateKey}
              />
            </div>

            {/* Daily WalletIcon Activity */}
            <ReportBucketTable
              title={t("features.finance.reports.walletDailyTitle", {
                defaultValue: "روند روزانه فعالیت کیف پول‌ها",
              })}
              keyHeader="تاریخ"
              buckets={walletDaily.data?.items}
              isLoading={walletDaily.isPending}
              formatKeyAsDate
            />
          </div>
        )}

        {/* Tab 3: Balances */}
        {reportTab === "balances" && (
          <div className="space-y-6">
            <ReportBucketTable
              title={t("features.finance.reports.balancesTitle", {
                defaultValue: "گزارش تجمیعی موجودی‌های سیستم",
              })}
              keyHeader="شاخص موجودی"
              buckets={walletBalances.data?.items}
              isLoading={walletBalances.isPending}
              translateKey={translateKey}
            />
          </div>
        )}
      </div>
    </main>
  );
}

function ReportBucketTable({
  title,
  keyHeader,
  buckets,
  isLoading,
  translateKey,
  formatKeyAsDate = false,
}: {
  title: string;
  keyHeader: string;
  buckets?: unknown;
  isLoading: boolean;
  translateKey?: (k: string) => string;
  formatKeyAsDate?: boolean;
}) {
  const items: ReportBucket[] = buckets
    ? Array.from(buckets as ArrayLike<ReportBucket>)
    : [];

  return (
    <Card padding="none">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 p-inset">
        <CardTitle>{title}</CardTitle>
        <span className="font-mono text-footnote text-muted-foreground">
          {items.length ? `${faNumber(items.length)} مورد` : ""}
        </span>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-body text-muted-foreground">
            <LoaderCircleIcon className="size-4 animate-spin text-primary" />
            در حال دریافت آمار...
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-footnote text-muted-foreground">
            داده‌ای در این بازه زمانی یافت نشد.
          </div>
        ) : (
          <div className="admin-scroll-x overflow-x-auto overscroll-x-contain">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-start text-footnote">
                    {keyHeader}
                  </TableHead>
                  <TableHead className="text-center text-footnote">
                    تعداد
                  </TableHead>
                  <TableHead className="text-end font-mono text-footnote">
                    مبلغ (میکرودلار)
                  </TableHead>
                  <TableHead className="text-end font-mono text-footnote">
                    مبلغ ریالی
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((b, idx) => {
                  const displayKey = formatKeyAsDate
                    ? formatDate(b.key)
                    : translateKey
                      ? translateKey(b.key)
                      : b.key;

                  return (
                    <TableRow key={`${b.key}-${idx}`}>
                      <TableCell className="text-footnote font-medium">
                        {displayKey}
                      </TableCell>
                      <TableCell className="text-center font-mono text-footnote">
                        {faNumber(b.count)}
                      </TableCell>
                      <TableCell className="text-end text-footnote">
                        <UsdmicroAmount
                          value={b.amount_usdmicro || 0}
                          amountClassName="text-primary font-semibold"
                        />
                      </TableCell>
                      <TableCell className="text-end font-mono text-footnote text-muted-foreground">
                        {b.amount_irr ? `${faNumber(b.amount_irr)} ریال` : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
