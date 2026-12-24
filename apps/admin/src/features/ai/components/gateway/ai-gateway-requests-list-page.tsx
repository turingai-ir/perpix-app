import { useMemo, useState } from "react";
import { Link, generatePath } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  ActiveEntityFilterBanner,
  DateRangeFilter,
} from "@/components/custom/entity-link";
import { APP_ROUTES_KEY } from "@/router/routes";
import { useAiModelsList } from "../../hooks/use-ai-models-list";
import { useAiProvidersList } from "../../hooks/use-ai-providers-list";
import {
  CpuIcon,
  ExternalLinkIcon,
  RotateCcwIcon,
  ChartNoAxesColumnIcon,
  ListFilterIcon,
} from "@animateicons/react/lucide";
import {
  useAiGatewayRequestsList,
  type AiGatewayRequestsRowItem,
} from "../../hooks/use-ai-gateway-requests-list";
import { useAiGatewayReports } from "../../hooks/use-ai-gateway-reports";
import { useTableQuery } from "@/hooks/use-table-query";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { SearchInput } from "@/components/custom/search-input";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { SelectField } from "@perpix/ui/components/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppTranslate } from "@/hooks";
import { UsdmicroAmount } from "@/components/custom/usdmicro-amount";
import { cn } from "@/lib/utils";
import type { AdminSort, GenerationStatusEnum } from "../../model/types";
import {
  GENERATION_STATUS_LABELS,
  GenerationStatusBadge,
} from "./generation-status-badge";
import { pinnedEndColumn } from "@/lib/table";

export function AiGatewayRequestsListPage() {
  const { t } = useAppTranslate();
  const [activeTab, setActiveTab] = useState<"list" | "reports">("list");

  const {
    page,
    limit,
    sort,
    search,
    filters,
    setPage,
    setLimit,
    setSort,
    setSearch,
    setFilter,
    resetFilters,
  } = useTableQuery({
    defaultLimit: 10,
    defaultSort: "-created_at",
  });

  const { models: availableModels } = useAiModelsList({ page: 1, limit: 100 });
  const { providers: availableProviders } = useAiProvidersList({
    page: 1,
    limit: 100,
  });

  const { requests, totalCount, isLoading, error, refetch } =
    useAiGatewayRequestsList({
      page,
      limit,
      sort: (sort as AdminSort) || "-created_at",
      search,
      userUuid: (filters.user_uuid as string) || undefined,
      modelUuid: (filters.model_uuid as string) || undefined,
      providerUuid: (filters.provider_uuid as string) || undefined,
      createdFrom: (filters.created_from as string) || undefined,
      createdTo: (filters.created_to as string) || undefined,
      status: (filters.status as GenerationStatusEnum | "ALL") || "ALL",
      openOnly: filters.open_only === true || filters.open_only === "true",
    });

  const {
    dailyReport,
    modelsReport,
    providersReport,
    statusesReport,
    isLoading: isReportsLoading,
  } = useAiGatewayReports({
    userUuid: (filters.user_uuid as string) || undefined,
  });

  const columns: DataTableColumn<AiGatewayRequestsRowItem>[] = useMemo(
    () => [
      {
        id: "uuid",
        header: t("features.ai.gateway.columns.uuid", {
          defaultValue: "شناسه درخواست",
        }),
        cell: (item) => (
          <Link
            to={`/ai/gateway-requests/${item.uuid}`}
            className="font-mono text-xs font-semibold text-primary hover:underline"
          >
            {item.uuid.slice(0, 8)}...
          </Link>
        ),
      },
      {
        id: "status",
        header: t("features.ai.gateway.columns.status", {
          defaultValue: "وضعیت",
        }),
        cell: (item) => <GenerationStatusBadge status={item.status} />,
      },
      {
        id: "model_name",
        header: t("features.ai.gateway.columns.model", {
          defaultValue: "مدل",
        }),
        cell: (item) => (
          <span className="text-xs font-medium text-foreground">
            {item.model_name || item.model_uuid || "-"}
          </span>
        ),
      },
      {
        id: "provider_name",
        header: t("features.ai.gateway.columns.provider", {
          defaultValue: "ارائه‌دهنده",
        }),
        cell: (item) => (
          <span className="font-mono text-xs text-muted-foreground">
            {item.provider_name || item.provider_uuid || "-"}
          </span>
        ),
      },
      {
        id: "cost",
        header: t("features.ai.gateway.columns.cost", {
          defaultValue: "هزینه (میکرودلار)",
        }),
        cell: (item) => {
          const micro =
            item.actual_cost_usdmicro ?? item.estimated_cost_usdmicro;
          return (
            <UsdmicroAmount
              value={micro}
              className="text-xs"
              amountClassName="font-semibold"
            />
          );
        },
      },
      {
        id: "attempts",
        header: t("features.ai.gateway.columns.retries", {
          defaultValue: "تلاش‌ها",
        }),
        cell: (item) => (
          <span className="font-mono text-xs">
            {item.attempts > 1 ? (
              <Badge variant="outline" className="text-amber-600">
                {item.attempts}
              </Badge>
            ) : (
              "۰"
            )}
          </span>
        ),
      },
      {
        id: "created_at",
        header: t("features.ai.gateway.columns.createdAt", {
          defaultValue: "زمان ثبت",
        }),
        cell: (item) => (
          <span className="text-xs text-muted-foreground" dir="ltr">
            {new Date(item.created_at).toLocaleString("fa-IR")}
          </span>
        ),
      },
      {
        id: "actions",
        ...pinnedEndColumn(),
        header: "",
        cell: (item) => (
          <div className="flex justify-end">
            <Link
              to={`/ai/gateway-requests/${item.uuid}`}
              {...iconAnimationProps()}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "h-8 gap-1 text-xs",
              )}
            >
              <ExternalLinkIcon className="size-3.5" />
              {t("common.details", { defaultValue: "جزئیات" })}
            </Link>
          </div>
        ),
      },
    ],
    [t],
  );

  const hasActiveFilters = Boolean(
    search ||
    filters.user_uuid ||
    (filters.status && filters.status !== "ALL") ||
    filters.open_only === true ||
    filters.open_only === "true" ||
    sort !== "-created_at",
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <CpuIcon aria-hidden="true" className="size-4" />
          <span>{t("overview.admin", { defaultValue: "پنل مدیریت" })}</span>
          <span>/</span>
          <span>
            {t("features.ai.gateway.menuTitle", {
              defaultValue: "درخواست‌های Gateway",
            })}
          </span>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {t("features.ai.gateway.pageTitle", {
                defaultValue: "درخواست‌های AI Gateway",
              })}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {t("features.ai.gateway.pageDesc", {
                defaultValue:
                  "مدیریت و نظارت بر کلیه فراخوانی‌های Gateway به ارائه‌دهندگان هوش مصنوعی",
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex w-full flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-1 sm:w-fit">
        <Button
          variant={activeTab === "list" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("list")}
          className="cursor-pointer gap-2"
        >
          <ListFilterIcon className="size-4" />
          {t("features.ai.gateway.tabs.list", {
            defaultValue: "لیست درخواست‌ها",
          })}
        </Button>
        <Button
          variant={activeTab === "reports" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("reports")}
          className="cursor-pointer gap-2"
        >
          <ChartNoAxesColumnIcon className="size-4" />
          {t("features.ai.gateway.tabs.reports", {
            defaultValue: "گزارش‌های Gateway",
          })}
        </Button>
      </div>

      {activeTab === "list" && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <SearchInput
                  value={search || ""}
                  onChange={setSearch}
                  placeholder={t("features.ai.gateway.searchPlaceholder", {
                    defaultValue: "جستجو در درخواست‌ها...",
                  })}
                />
              </div>

              <div>
                <SelectField
                  aria-label="وضعیت درخواست"
                  value={(filters.status as string) || "ALL"}
                  onValueChange={(val) => setFilter("status", val ?? "ALL")}
                  options={[
                    {
                      value: "ALL",
                      label: t("features.ai.gateway.statuses.all", {
                        defaultValue: "همه وضعیت‌ها",
                      }),
                    },
                    ...Object.entries(GENERATION_STATUS_LABELS).map(
                      ([value, label]) => ({ value, label }),
                    ),
                  ]}
                  popupVariant="flat"
                />
              </div>

              <div>
                <SelectField
                  aria-label="درخواست‌های در جریان"
                  value={
                    filters.open_only === true || filters.open_only === "true"
                      ? "true"
                      : "false"
                  }
                  onValueChange={(val) =>
                    setFilter("open_only", val === "true" ? "true" : undefined)
                  }
                  options={[
                    { value: "false", label: "همه درخواست‌ها" },
                    { value: "true", label: "فقط باز (در جریان)" },
                  ]}
                  popupVariant="flat"
                />
              </div>

              <div>
                <SelectField
                  aria-label="مدل"
                  value={(filters.model_uuid as string) || "ALL"}
                  onValueChange={(val) =>
                    setFilter(
                      "model_uuid",
                      !val || val === "ALL" ? undefined : val,
                    )
                  }
                  searchable
                  searchPlaceholder="جستجوی مدل..."
                  options={[
                    { value: "ALL", label: "همه مدل‌ها" },
                    ...availableModels.map((m) => ({
                      value: m.uuid,
                      label: m.display_name || m.name,
                    })),
                  ]}
                  popupVariant="flat"
                />
              </div>

              <div>
                <SelectField
                  aria-label="ارائه‌دهنده"
                  value={(filters.provider_uuid as string) || "ALL"}
                  onValueChange={(val) =>
                    setFilter(
                      "provider_uuid",
                      !val || val === "ALL" ? undefined : val,
                    )
                  }
                  searchable
                  searchPlaceholder="جستجوی ارائه‌دهنده..."
                  options={[
                    { value: "ALL", label: "همه ارائه‌دهندگان" },
                    ...availableProviders.map((p) => ({
                      value: p.uuid,
                      label: p.display_name || p.name,
                    })),
                  ]}
                  popupVariant="flat"
                />
              </div>

              <div>
                <SelectField
                  aria-label={t("common.sortLabel", {
                    defaultValue: "مرتب‌سازی",
                  })}
                  value={sort || "-created_at"}
                  onValueChange={(val) => {
                    if (val) setSort(val);
                  }}
                  options={[
                    {
                      value: "-created_at",
                      label: t("common.sortNewest", { defaultValue: "جدیدترین" }),
                    },
                    {
                      value: "created_at",
                      label: t("common.sortOldest", {
                        defaultValue: "قدیمی‌ترین",
                      }),
                    },
                  ]}
                  popupVariant="flat"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs">
                <span className="text-muted-foreground">
                  {t("common.filtersApplied", {
                    defaultValue: "فیلترها اعمال شده‌اند",
                  })}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <RotateCcwIcon className="size-3.5" />
                  {t("common.resetFilters", { defaultValue: "حذف فیلترها" })}
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <DateRangeFilter
              from={filters.created_from as string | undefined}
              to={filters.created_to as string | undefined}
              onFromChange={(val) => setFilter("created_from", val)}
              onToChange={(val) => setFilter("created_to", val)}
            />
          </div>

          {typeof filters.user_uuid === "string" && filters.user_uuid && (
            <ActiveEntityFilterBanner
              entityLabel="کاربر"
              value={filters.user_uuid}
              detailHref={generatePath(APP_ROUTES_KEY.users.detail.path, {
                userUuid: filters.user_uuid,
              })}
              onClear={() => setFilter("user_uuid", undefined)}
            />
          )}

          {/* Table */}
          <DataTable<AiGatewayRequestsRowItem>
            keyExtractor={(item) => item.uuid}
            data={requests ? Array.from(requests) : []}
            columns={columns}
            isLoading={isLoading}
            isError={Boolean(error)}
            errorMessage={error instanceof Error ? error.message : undefined}
            onRetry={() => void refetch()}
            pagination={{
              page,
              limit,
              totalCount,
              onPageChange: setPage,
              onLimitChange: setLimit,
            }}
            emptyMessage={t("features.ai.gateway.empty", {
              defaultValue: "درخواستی یافت نشد.",
            })}
          />
        </div>
      )}

      {activeTab === "reports" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Statuses */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">
                  {t("features.ai.gateway.reports.statuses", {
                    defaultValue: "بر اساس وضعیت",
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {isReportsLoading ? (
                  <p className="text-xs text-muted-foreground">
                    در حال بارگذاری...
                  </p>
                ) : (
                  statusesReport.map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs"
                    >
                      <span>
                        {b.key && b.key in GENERATION_STATUS_LABELS ? (
                          <GenerationStatusBadge
                            status={b.key as GenerationStatusEnum}
                          />
                        ) : (
                          b.key || "-"
                        )}
                      </span>
                      <span className="font-mono font-bold">
                        {b.count.toLocaleString("fa-IR")}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Models */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">
                  {t("features.ai.gateway.reports.models", {
                    defaultValue: "بر اساس مدل",
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {isReportsLoading ? (
                  <p className="text-xs text-muted-foreground">
                    در حال بارگذاری...
                  </p>
                ) : (
                  modelsReport.slice(0, 5).map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="truncate font-mono">{b.key || "-"}</span>
                      <span className="font-mono font-bold">
                        {b.count.toLocaleString("fa-IR")}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Providers */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">
                  {t("features.ai.gateway.reports.providers", {
                    defaultValue: "بر اساس ارائه‌دهنده",
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {isReportsLoading ? (
                  <p className="text-xs text-muted-foreground">
                    در حال بارگذاری...
                  </p>
                ) : (
                  providersReport.slice(0, 5).map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="truncate font-mono">{b.key || "-"}</span>
                      <span className="font-mono font-bold">
                        {b.count.toLocaleString("fa-IR")}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Daily */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">
                  {t("features.ai.gateway.reports.daily", {
                    defaultValue: "روند روزانه",
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {isReportsLoading ? (
                  <p className="text-xs text-muted-foreground">
                    در حال بارگذاری...
                  </p>
                ) : (
                  dailyReport.slice(0, 5).map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs"
                    >
                      <span
                        className="font-mono text-muted-foreground"
                        dir="ltr"
                      >
                        {b.key}
                      </span>
                      <span className="font-mono font-bold">
                        {b.count.toLocaleString("fa-IR")}
                      </span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
