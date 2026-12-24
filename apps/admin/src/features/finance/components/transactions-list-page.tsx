import { useMemo, useState } from "react";
import { Link } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  ReceiptIcon,
  CopyIcon,
  CheckIcon,
  RotateCcwIcon,
  ArrowUpRightIcon,
  ArrowDownLeftIcon,
  RefreshCwIcon,
} from "@animateicons/react/lucide";
import {
  useTransactionsList,
  type TransactionsRowItem,
} from "../hooks/use-transactions-list";
import { useTableQuery } from "@/hooks/use-table-query";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { SearchInput } from "@/components/custom/search-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SelectField } from "@perpix/ui/components/select";
import { useAppTranslate } from "@/hooks";
import {
  BalanceChange,
  UsdmicroAmount,
} from "@/components/custom/usdmicro-amount";
import { generatePath } from "react-router";
import {
  ActiveEntityFilterBanner,
  DateRangeFilter,
} from "@/components/custom/entity-link";
import { APP_ROUTES_KEY } from "@/router/routes";
import type {
  AdminSort,
  WalletTransactionTypeEnum,
  WalletOperationSourceEnum,
} from "../model/types";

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

export function TransactionsListPage() {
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
    type?: WalletTransactionTypeEnum;
    source?: WalletOperationSourceEnum;
    direction?: "credit" | "debit";
    user_uuid?: string;
    wallet_uuid?: string;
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
      search: search || undefined,
      type: filters.type,
      source: filters.source,
      direction: filters.direction,
      user_uuid: filters.user_uuid,
      wallet_uuid: filters.wallet_uuid,
      created_from: filters.created_from,
      created_to: filters.created_to,
    }),
    [offset, limit, sort, search, filters],
  );

  const { data, isPending, isError, error, refetch } =
    useTransactionsList(queryParams);

  const handleCopy = (text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const hasActiveFilters = Boolean(
    search ||
    filters.type ||
    filters.source ||
    filters.direction ||
    filters.user_uuid ||
    filters.wallet_uuid ||
    filters.created_from ||
    filters.created_to ||
    sort !== "-created_at",
  );

  const columns: DataTableColumn<TransactionsRowItem>[] = useMemo(
    () => [
      {
        id: "uuid",
        header: t("features.finance.transactions.columns.id", {
          defaultValue: "شناسه تراکنش",
        }),
        cell: (tx) => {
          const isCopied = copiedId === tx.uuid;
          return (
            <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <span title={tx.uuid}>
                {tx.uuid.slice(0, 8)}…{tx.uuid.slice(-4)}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(tx.uuid)}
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
        id: "wallet_uuid",
        header: t("features.finance.transactions.columns.wallet", {
          defaultValue: "کیف پول",
        }),
        cell: (tx) => (
          <Link
            to={`/finance/wallets/${tx.wallet_uuid}`}
            className="font-mono text-xs text-primary hover:underline"
            title={tx.wallet_uuid}
          >
            {tx.wallet_uuid.slice(0, 8)}…
          </Link>
        ),
      },
      {
        id: "user_uuid",
        header: t("features.finance.transactions.columns.user", {
          defaultValue: "کاربر",
        }),
        cell: (tx) => (
          <Link
            to={`/users/${tx.user_uuid}`}
            className="font-mono text-xs text-primary hover:underline"
            title={tx.user_uuid}
          >
            {tx.user_uuid.slice(0, 8)}…
          </Link>
        ),
      },
      {
        id: "type",
        header: t("features.finance.transactions.columns.type", {
          defaultValue: "نوع",
        }),
        cell: (tx) => {
          if (tx.type === "DEPOSIT") {
            return (
              <Badge variant="success" className="gap-1">
                <ArrowDownLeftIcon className="size-3" />
                {t("features.finance.transactions.typeLabels.DEPOSIT", {
                  defaultValue: "واریز",
                })}
              </Badge>
            );
          }
          if (tx.type === "WITHDRAW") {
            return (
              <Badge variant="destructive" className="gap-1">
                <ArrowUpRightIcon className="size-3" />
                {t("features.finance.transactions.typeLabels.WITHDRAW", {
                  defaultValue: "برداشت",
                })}
              </Badge>
            );
          }
          return (
            <Badge variant="warning" className="gap-1">
              <RefreshCwIcon className="size-3" />
              {t("features.finance.transactions.typeLabels.REFUND", {
                defaultValue: "استرداد",
              })}
            </Badge>
          );
        },
      },
      {
        id: "source",
        header: t("features.finance.transactions.columns.source", {
          defaultValue: "منبع تراکنش",
        }),
        cell: (tx) => (
          <Badge variant="outline" className="text-xs">
            {t(`features.finance.transactions.sourceLabels.${tx.source}`, {
              defaultValue: tx.source,
            })}
          </Badge>
        ),
      },
      {
        id: "amount",
        header: t("features.finance.transactions.columns.amount", {
          defaultValue: "مبلغ",
        }),
        cell: (tx) => {
          const isPositive = tx.type === "DEPOSIT" || tx.type === "REFUND";
          return (
            <span className="flex items-baseline gap-0.5 text-sm font-semibold">
              <span
                className={isPositive ? "text-emerald-600" : "text-destructive"}
              >
                {isPositive ? "+" : "-"}
              </span>
              <UsdmicroAmount
                value={tx.amount_usdmicro ?? 0}
                amountClassName={
                  isPositive ? "text-emerald-600" : "text-destructive"
                }
              />
            </span>
          );
        },
      },
      {
        id: "balance_change",
        header: t("features.finance.transactions.columns.balanceChange", {
          defaultValue: "مانده موجودی",
        }),
        cell: (tx) => (
          <BalanceChange
            before={tx.balance_before ?? 0}
            after={tx.balance_after ?? 0}
          />
        ),
      },
      {
        id: "created_at",
        header: t("features.finance.transactions.columns.date", {
          defaultValue: "تاریخ",
        }),
        cell: (tx) => (
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            {formatDate(tx.created_at)}
          </span>
        ),
      },
    ],
    [copiedId, t],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <ReceiptIcon aria-hidden="true" className="size-4" />
          <span>{t("overview.admin", { defaultValue: "پنل مدیریت" })}</span>
          <span>/</span>
          <span>
            {t("features.finance.menuTitle", { defaultValue: "مالی" })}
          </span>
          <span>/</span>
          <span className="font-medium text-foreground">
            {t("features.finance.transactions.title", {
              defaultValue: "تراکنش‌ها",
            })}
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("features.finance.transactions.title", {
            defaultValue: "تراکنش‌های کیف پول",
          })}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("features.finance.transactions.description", {
            defaultValue:
              "مشاهده و پیگیری سوابق تراکنش‌های شارژ، مصرف و بازگشت اعتبار",
          })}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t(
                "features.finance.transactions.filters.searchPlaceholder",
                {
                  defaultValue: "جستجو در توضیحات یا شناسه‌ها...",
                },
              )}
            />
          </div>

          {/* Type Filter */}
          <div>
            <SelectField
              aria-label={t("features.finance.transactions.filters.typeLabel", {
                defaultValue: "نوع تراکنش",
              })}
              value={filters.type || "all"}
              onValueChange={(val) => setFilter("type", val ?? "all")}
              options={[
                {
                  value: "all",
                  label: t("features.finance.transactions.filters.allTypes", {
                    defaultValue: "همه انواع",
                  }),
                },
                { value: "DEPOSIT", label: "واریز (DEPOSIT)" },
                { value: "WITHDRAW", label: "برداشت (WITHDRAW)" },
                { value: "REFUND", label: "استرداد (REFUND)" },
              ]}
              popupVariant="flat"
            />
          </div>

          {/* Source Filter */}
          <div>
            <SelectField
              aria-label={t("features.finance.transactions.filters.sourceLabel", {
                defaultValue: "منبع تراکنش",
              })}
              value={filters.source || "all"}
              onValueChange={(val) => setFilter("source", val ?? "all")}
              options={[
                {
                  value: "all",
                  label: t("features.finance.transactions.filters.allSources", {
                    defaultValue: "همه منابع",
                  }),
                },
                { value: "admin", label: "ادمین (admin)" },
                { value: "ai_gateway_request", label: "درخواست Gateway" },
                { value: "ai_task_message", label: "وظیفه هوش مصنوعی" },
                { value: "subscription", label: "خرید اشتراک" },
              ]}
              popupVariant="flat"
            />
          </div>

          {/* Direction Filter */}
          <div>
            <SelectField
              aria-label="جهت تراکنش"
              value={filters.direction || "all"}
              onValueChange={(val) => setFilter("direction", val ?? "all")}
              options={[
                { value: "all", label: "همه جهات (بدهکار/بستانکار)" },
                { value: "credit", label: "افزایش موجودی (Credit)" },
                { value: "debit", label: "کاهش موجودی (Debit)" },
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
                { value: "-created_at", label: "جدیدترین ابتدا" },
                { value: "created_at", label: "قدیمی‌ترین ابتدا" },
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

        {filters.wallet_uuid && (
          <ActiveEntityFilterBanner
            entityLabel="کیف پول"
            value={filters.wallet_uuid}
            detailHref={generatePath(APP_ROUTES_KEY.finance.wallets.detail.path, {
              walletUuid: filters.wallet_uuid,
            })}
            onClear={() => setFilter("wallet_uuid", undefined)}
          />
        )}

        {/* Active Filters Clear Button */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs">
            <span className="text-muted-foreground">
              {t("features.finance.transactions.filters.activeFilters", {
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

      {/* Transactions Table */}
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
