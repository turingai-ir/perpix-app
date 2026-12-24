import { useMemo, useState } from "react";
import { Link, generatePath } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { ActiveEntityFilterBanner } from "@/components/custom/entity-link";
import { APP_ROUTES_KEY } from "@/router/routes";
import {
  BotIcon,
  ExternalLinkIcon,
  RotateCcwIcon,
  ChartNoAxesColumnIcon,
  ListFilterIcon,
  FileTextIcon,
  ImageIcon as ImageIcon,
  MusicIcon,
  VideoIcon,
} from "@animateicons/react/lucide";
import {
  useAiTasksList,
  type AiTasksRowItem,
} from "../../hooks/use-ai-tasks-list";
import { useAiTaskReports } from "../../hooks/use-ai-task-reports";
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
import { cn } from "@/lib/utils";
import type { AdminSort, AiTaskTypeEnum } from "../../model/types";
import { pinnedEndColumn } from "@/lib/table";

export function AiTasksListPage() {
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

  const { tasks, totalCount, isLoading, error, refetch } = useAiTasksList({
    page,
    limit,
    sort: (sort as AdminSort) || "-created_at",
    search,
    userUuid: (filters.user_uuid as string) || undefined,
    taskType: (filters.task_type as AiTaskTypeEnum | "ALL") || "ALL",
  });

  const {
    dailyReport,
    typesReport,
    isLoading: isReportsLoading,
  } = useAiTaskReports({
    userUuid: (filters.user_uuid as string) || undefined,
  });

  const renderTaskTypeBadge = (type: string) => {
    switch (type?.toUpperCase()) {
      case "TEXT":
        return (
          <Badge
            variant="outline"
            className="gap-1 border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400"
          >
            <FileTextIcon className="size-3" />
            متن (Text)
          </Badge>
        );
      case "IMAGE":
        return (
          <Badge
            variant="outline"
            className="gap-1 border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-400"
          >
            <ImageIcon className="size-3" />
            تصویر (Image)
          </Badge>
        );
      case "AUDIO":
        return (
          <Badge
            variant="outline"
            className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          >
            <MusicIcon className="size-3" />
            صدا (Audio)
          </Badge>
        );
      case "VIDEO":
        return (
          <Badge
            variant="outline"
            className="gap-1 border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
          >
            <VideoIcon className="size-3" />
            ویدیو (VideoIcon)
          </Badge>
        );
      default:
        return <Badge variant="secondary">{type || "سایر"}</Badge>;
    }
  };

  const columns: DataTableColumn<AiTasksRowItem>[] = useMemo(
    () => [
      {
        id: "uuid",
        header: t("features.ai.tasks.columns.uuid", {
          defaultValue: "شناسه وظیفه",
        }),
        cell: (item) => (
          <div className="space-y-0.5">
            <Link
              to={`/ai/tasks/${item.uuid}`}
              className="font-mono text-xs font-semibold text-primary hover:underline"
            >
              {item.uuid}
            </Link>
          </div>
        ),
      },
      {
        id: "task_type",
        header: t("features.ai.tasks.columns.type", {
          defaultValue: "نوع وظیفه",
        }),
        cell: (item) => renderTaskTypeBadge(item.task_type),
      },
      {
        id: "user_uuid",
        header: t("features.ai.tasks.columns.user", {
          defaultValue: "کاربر",
        }),
        cell: (item) => (
          <Link
            to={`/users/${item.user_uuid}`}
            className="font-mono text-xs text-muted-foreground hover:text-foreground"
          >
            {item.user_uuid.slice(0, 8)}...
          </Link>
        ),
      },
      {
        id: "created_at",
        header: t("features.ai.tasks.columns.createdAt", {
          defaultValue: "تاریخ ثبت",
        }),
        cell: (item) => (
          <span className="text-xs text-muted-foreground" dir="ltr">
            {new Date(item.created_at).toLocaleString("fa-IR")}
          </span>
        ),
      },
      {
        id: "updated_at",
        header: t("features.ai.tasks.columns.updatedAt", {
          defaultValue: "آخرین بروزرسانی",
        }),
        cell: (item) => (
          <span className="text-xs text-muted-foreground" dir="ltr">
            {new Date(item.updated_at).toLocaleString("fa-IR")}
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
              to={`/ai/tasks/${item.uuid}`}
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
    (filters.task_type && filters.task_type !== "ALL") ||
    sort !== "-created_at",
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <BotIcon aria-hidden="true" className="size-4" />
          <span>{t("overview.admin", { defaultValue: "پنل مدیریت" })}</span>
          <span>/</span>
          <span>
            {t("features.ai.tasks.menuTitle", {
              defaultValue: "وظایف هوش مصنوعی",
            })}
          </span>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {t("features.ai.tasks.pageTitle", {
                defaultValue: "مدیریت وظایف هوش مصنوعی",
              })}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {t("features.ai.tasks.pageDesc", {
                defaultValue:
                  "مشاهده و بررسی صف وظایف پردازشی کاربران، پیام‌ها و گزارش‌های روزانه",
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
          {t("features.ai.tasks.tabs.list", { defaultValue: "لیست وظایف" })}
        </Button>
        <Button
          variant={activeTab === "reports" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("reports")}
          className="cursor-pointer gap-2"
        >
          <ChartNoAxesColumnIcon className="size-4" />
          {t("features.ai.tasks.tabs.reports", {
            defaultValue: "گزارش‌های آماری",
          })}
        </Button>
      </div>

      {activeTab === "list" && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <SearchInput
                  value={search || ""}
                  onChange={setSearch}
                  placeholder={t("features.ai.tasks.searchPlaceholder", {
                    defaultValue: "جستجو در وظایف...",
                  })}
                />
              </div>

              <div>
                <SelectField
                  aria-label={t("features.ai.tasks.typeLabel", {
                    defaultValue: "نوع وظیفه",
                  })}
                  value={(filters.task_type as string) || "ALL"}
                  onValueChange={(val) => setFilter("task_type", val ?? "ALL")}
                  options={[
                    {
                      value: "ALL",
                      label: t("features.ai.tasks.types.all", {
                        defaultValue: "همه انواع وظایف",
                      }),
                    },
                    { value: "TEXT", label: "متن (TEXT)" },
                    { value: "IMAGE", label: "تصویر (IMAGE)" },
                    { value: "AUDIO", label: "صدا (AUDIO)" },
                    { value: "VIDEO", label: "ویدیو (VIDEO)" },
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

          {/* Tasks Table */}
          <DataTable<AiTasksRowItem>
            keyExtractor={(item) => item.uuid}
            data={tasks ? Array.from(tasks) : []}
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
            emptyMessage={t("features.ai.tasks.empty", {
              defaultValue: "وظیفه‌ای مطابق با این فیلترها یافت نشد.",
            })}
          />
        </div>
      )}

      {activeTab === "reports" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Types Report */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-bold">
                  {t("features.ai.tasks.reports.typesTitle", {
                    defaultValue: "توزیع وظایف بر اساس نوع محتوا",
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isReportsLoading ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    در حال دریافت آمار...
                  </div>
                ) : typesReport.length === 0 ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    داده‌ای برای نمایش موجود نیست.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {typesReport.map(
                      (b: { key?: string; count: number }, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-lg border p-3"
                        >
                          <div className="flex items-center gap-2">
                            {renderTaskTypeBadge(b.key || "")}
                          </div>
                          <span className="font-mono text-sm font-bold">
                            {b.count.toLocaleString("fa-IR")} مورد
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Daily Report */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-bold">
                  {t("features.ai.tasks.reports.dailyTitle", {
                    defaultValue: "روند روزانه ثبت وظایف",
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isReportsLoading ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    در حال دریافت آمار...
                  </div>
                ) : dailyReport.length === 0 ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    داده‌ای برای نمایش موجود نیست.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dailyReport
                      .slice(0, 10)
                      .map(
                        (b: { key?: string; count: number }, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between rounded-lg border p-2.5 text-xs"
                          >
                            <span
                              className="font-mono text-muted-foreground"
                              dir="ltr"
                            >
                              {b.key}
                            </span>
                            <span className="font-bold">
                              {b.count.toLocaleString("fa-IR")} وظیفه
                            </span>
                          </div>
                        ),
                      )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
