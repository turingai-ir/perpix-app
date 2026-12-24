import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  CreditCardIcon,
  CopyIcon,
  CheckIcon,
  EyeIcon,
  RotateCcwIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";
import {
  usePaymentsList,
  type PaymentsRowItem,
} from "../hooks/use-payments-list";
import { useTableQuery } from "@/hooks/use-table-query";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { SearchInput } from "@/components/custom/search-input";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { SelectField } from "@perpix/ui/components/select";
import { useAppTranslate } from "@/hooks";
import { UsdmicroAmount } from "@/components/custom/usdmicro-amount";
import { cn } from "@/lib/utils";
import {
  ActiveEntityFilterBanner,
  DateRangeFilter,
} from "@/components/custom/entity-link";
import { APP_ROUTES_KEY } from "@/router/routes";
import { generatePath } from "react-router";
import type {
  AdminSort,
  FinancialStatusEnum,
  FulfillmentStatusEnum,
  PaymentTargetTypeEnum,
} from "../model/types";
import { pinnedEndColumn } from "@/lib/table";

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

export function PaymentsListPage() {
  const { t } = useAppTranslate();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const {
    page,
    limit,
    offset,
    sort,
    search,
    filters,
    setPage,
    setLimit,
    setSort,
    setSearch,
    setFilter,
    resetFilters,
  } = useTableQuery<{
    financial_status?: FinancialStatusEnum;
    fulfillment_status?: FulfillmentStatusEnum;
    target_type?: PaymentTargetTypeEnum;
    user_uuid?: string;
    created_from?: string;
    created_to?: string;
  }>({
    defaultLimit: 20,
    defaultSort: "-created_at",
  });

  const queryParams = useMemo(
    () => ({
      offset,
      limit,
      sort: sort as AdminSort,
      tracking_code: search || undefined,
      financial_status: filters.financial_status,
      fulfillment_status: filters.fulfillment_status,
      target_type: filters.target_type,
      user_uuid: filters.user_uuid,
      created_from: filters.created_from,
      created_to: filters.created_to,
    }),
    [offset, limit, sort, search, filters],
  );

  const { data, isPending, isError, error, refetch } =
    usePaymentsList(queryParams);

  const handleCopy = (text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const hasActiveFilters = Boolean(
    search ||
    filters.financial_status ||
    filters.fulfillment_status ||
    filters.target_type ||
    filters.user_uuid ||
    filters.created_from ||
    filters.created_to ||
    sort !== "-created_at",
  );

  const renderStatusBadge = useCallback(
    (status: string) => {
      switch (status) {
        case "SUCCEEDED":
          return (
            <Badge variant="success" className="gap-1">
              <CircleCheckIcon className="size-3" />
              {t("features.finance.payments.statusLabels.SUCCEEDED", {
                defaultValue: "موفق",
              })}
            </Badge>
          );
        case "FAILED":
          return (
            <Badge variant="destructive" className="gap-1">
              <CircleXIcon className="size-3" />
              {t("features.finance.payments.statusLabels.FAILED", {
                defaultValue: "ناموفق",
              })}
            </Badge>
          );
        case "PENDING":
        case "PROCESSING":
          return (
            <Badge variant="warning" className="gap-1">
              <ClockIcon className="size-3" />
              {t(`features.finance.payments.statusLabels.${status}`, {
                defaultValue:
                  status === "PENDING" ? "در انتظار" : "در حال پردازش",
              })}
            </Badge>
          );
        case "REQUIRES_REVIEW":
          return (
            <Badge variant="default" className="gap-1 bg-purple-600 text-white">
              <TriangleAlertIcon className="size-3" />
              {t("features.finance.payments.statusLabels.REQUIRES_REVIEW", {
                defaultValue: "نیازمند بررسی",
              })}
            </Badge>
          );
        case "CLOSED":
          return (
            <Badge variant="muted" className="gap-1">
              <CircleXIcon className="size-3" />
              {t("features.finance.payments.statusLabels.CLOSED", {
                defaultValue: "بسته شده",
              })}
            </Badge>
          );
        default:
          return (
            <Badge variant="muted">
              {t(`features.finance.payments.statusLabels.${status}`, {
                defaultValue: status,
              })}
            </Badge>
          );
      }
    },
    [t],
  );

  const columns: DataTableColumn<PaymentsRowItem>[] = useMemo(
    () => [
      {
        id: "uuid",
        header: t("features.finance.payments.columns.id", {
          defaultValue: "شناسه پرداخت",
        }),
        cell: (item) => {
          const isCopied = copiedId === item.uuid;
          return (
            <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <span title={item.uuid}>
                {item.uuid.slice(0, 8)}…{item.uuid.slice(-4)}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(item.uuid)}
                aria-label="کپی شناسه"
                {...iconAnimationProps()}
                className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {isCopied ? (
                  <CheckIcon className="size-3.5 text-emerald-600" />
                ) : (
                  <CopyIcon className="size-3.5" />
                )}
              </button>
            </div>
          );
        },
      },
      {
        id: "user_uuid",
        header: t("features.finance.payments.columns.user", {
          defaultValue: "کاربر",
        }),
        cell: (item) => (
          <Link
            to={`/users/${item.user_uuid}`}
            className="font-mono text-xs text-primary hover:underline"
            title={item.user_uuid}
          >
            {item.user_uuid.slice(0, 8)}…
          </Link>
        ),
      },
      {
        id: "target_type",
        header: t("features.finance.payments.columns.type", {
          defaultValue: "نوع",
        }),
        cell: (item) => (
          <Badge variant="secondary">
            {t(`features.finance.payments.targetLabels.${item.target_type}`, {
              defaultValue:
                item.target_type === "wallet_topup"
                  ? "شارژ کیف پول"
                  : item.target_type === "subscription"
                    ? "خرید اشتراک"
                    : item.target_type,
            })}
          </Badge>
        ),
      },
      {
        id: "amount_irr",
        header: t("features.finance.payments.columns.amount", {
          defaultValue: "مبلغ (ریال)",
        }),
        cell: (item) => (
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold tabular-nums">
              {faNumber(item.total_irr)}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                {t("common.rial", { defaultValue: "ریال" })}
              </span>
            </span>
            <UsdmicroAmount
              value={item.total_usdmicro}
              hint="inline"
              className="text-xs"
            />
          </div>
        ),
      },
      {
        id: "financial_status",
        header: t("features.finance.payments.columns.financialStatus", {
          defaultValue: "وضعیت مالی",
        }),
        cell: (item) => renderStatusBadge(item.financial_status),
      },
      {
        id: "fulfillment_status",
        header: t("features.finance.payments.columns.fulfillmentStatus", {
          defaultValue: "وضعیت تحویل",
        }),
        cell: (item) => (
          <span className="text-xs text-muted-foreground">
            {t(
              `features.finance.payments.fulfillmentLabels.${item.fulfillment_status}`,
              {
                defaultValue: item.fulfillment_status,
              },
            )}
          </span>
        ),
      },
      {
        id: "created_at",
        header: t("features.finance.payments.columns.date", {
          defaultValue: "تاریخ ثبت",
        }),
        cell: (item) => (
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            {formatDate(item.created_at)}
          </span>
        ),
      },
      {
        id: "actions",
        ...pinnedEndColumn("text-left"),
        header: t("features.finance.payments.columns.actions", {
          defaultValue: "عملیات",
        }),
        cell: (item) => (
          <Link
            to={`/finance/payments/${item.uuid}`}
            {...iconAnimationProps()}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5 text-xs",
            )}
          >
            <EyeIcon className="size-3.5" />
            {t("common.details", { defaultValue: "جزئیات" })}
          </Link>
        ),
      },
    ],
    [copiedId, renderStatusBadge, t],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <CreditCardIcon aria-hidden="true" className="size-4" />
          <span>{t("overview.admin", { defaultValue: "پنل مدیریت" })}</span>
          <span>/</span>
          <span>
            {t("features.finance.menuTitle", { defaultValue: "مالی" })}
          </span>
          <span>/</span>
          <span className="font-medium text-foreground">
            {t("features.finance.payments.title", {
              defaultValue: "پرداخت‌ها",
            })}
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("features.finance.payments.title", {
            defaultValue: "مدیریت پرداخت‌ها",
          })}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("features.finance.payments.description", {
            defaultValue:
              "مشاهده، رهگیری و بررسی وضعیت پرداخت‌ها و تراکنش‌های بانکی",
          })}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {/* Tracking code search */}
          <div>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t(
                "features.finance.payments.filters.searchPlaceholder",
                {
                  defaultValue: "جستجو بر اساس کد پیگیری...",
                },
              )}
            />
          </div>

          {/* Financial Status Filter */}
          <div>
            <SelectField
              aria-label={t("features.finance.payments.filters.statusLabel", {
                defaultValue: "وضعیت مالی",
              })}
              value={filters.financial_status || "all"}
              onValueChange={(val) =>
                setFilter("financial_status", val ?? "all")
              }
              options={[
                {
                  value: "all",
                  label: t("features.finance.payments.filters.allStatuses", {
                    defaultValue: "همه وضعیت‌ها",
                  }),
                },
                {
                  value: "SUCCEEDED",
                  label: t("features.finance.payments.statusLabels.SUCCEEDED", {
                    defaultValue: "موفق",
                  }),
                },
                {
                  value: "PENDING",
                  label: t("features.finance.payments.statusLabels.PENDING", {
                    defaultValue: "در انتظار",
                  }),
                },
                {
                  value: "CLOSED",
                  label: t("features.finance.payments.statusLabels.CLOSED", {
                    defaultValue: "بسته شده",
                  }),
                },
              ]}
              popupVariant="flat"
            />
          </div>

          {/* Target Type Filter */}
          <div>
            <SelectField
              aria-label={t("features.finance.payments.filters.typeLabel", {
                defaultValue: "نوع مقصد",
              })}
              value={filters.target_type || "all"}
              onValueChange={(val) => setFilter("target_type", val ?? "all")}
              options={[
                {
                  value: "all",
                  label: t("features.finance.payments.filters.allTypes", {
                    defaultValue: "همه انواع",
                  }),
                },
                {
                  value: "wallet_topup",
                  label: t(
                    "features.finance.payments.targetLabels.wallet_topup",
                    { defaultValue: "شارژ کیف پول" },
                  ),
                },
                {
                  value: "subscription",
                  label: t(
                    "features.finance.payments.targetLabels.subscription",
                    { defaultValue: "اشتراک" },
                  ),
                },
              ]}
              popupVariant="flat"
            />
          </div>

          {/* Fulfillment Status Filter */}
          <div>
            <SelectField
              aria-label="وضعیت تحویل"
              value={filters.fulfillment_status || "all"}
              onValueChange={(val) =>
                setFilter("fulfillment_status", val ?? "all")
              }
              options={[
                { value: "all", label: "همه وضعیت‌های تحویل" },
                { value: "SUCCEEDED", label: "تحویل موفق" },
                { value: "PENDING", label: "در حال تحویل" },
                { value: "NOT_READY", label: "آماده نیست" },
                { value: "NEEDS_REVIEW", label: "نیازمند بررسی" },
              ]}
              popupVariant="flat"
            />
          </div>

          {/* Sort Filter */}
          <div>
            <SelectField
              aria-label={t("common.sortLabel", {
                defaultValue: "مرتب‌سازی",
              })}
              value={sort}
              onValueChange={(val) => {
                if (val) setSort(val);
              }}
              options={[
                {
                  value: "-created_at",
                  label: t("features.finance.payments.filters.sortNewest", {
                    defaultValue: "جدیدترین ابتدا",
                  }),
                },
                {
                  value: "created_at",
                  label: t("features.finance.payments.filters.sortOldest", {
                    defaultValue: "قدیمی‌ترین ابتدا",
                  }),
                },
              ]}
              popupVariant="flat"
            />
          </div>
        </div>

        <DateRangeFilter
          from={filters.created_from}
          to={filters.created_to}
          onFromChange={(val) => setFilter("created_from", val)}
          onToChange={(val) => setFilter("created_to", val)}
        />

        {filters.user_uuid && (
          <ActiveEntityFilterBanner
            entityLabel="کاربر"
            value={filters.user_uuid}
            detailHref={generatePath(APP_ROUTES_KEY.users.detail.path, {
              userUuid: filters.user_uuid,
            })}
            onClear={() => setFilter("user_uuid", undefined)}
          />
        )}

        {/* Active Filters Clear Button */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs">
            <span className="text-muted-foreground">
              {t("features.finance.payments.filters.activeFilters", {
                defaultValue: "فیلترها اعمال شده‌اند",
              })}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcwIcon className="size-3" />
              {t("common.resetFilters", {
                defaultValue: "پاک کردن همه فیلترها",
              })}
            </Button>
          </div>
        )}
      </div>

      {/* Payments Table */}
      <DataTable
        columns={columns}
        data={data?.items ? Array.from(data.items) : undefined}
        isLoading={isPending}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => {
          void refetch();
        }}
        keyExtractor={(item) => item.uuid}
        pagination={{
          page,
          limit,
          totalCount: data?.total_count ?? 0,
          hasNext: data?.has_next,
          onPageChange: setPage,
          onLimitChange: setLimit,
        }}
      />
    </div>
  );
}
