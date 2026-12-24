import { useMemo } from "react";
import { Link } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  ShieldAlertIcon,
  RotateCcwIcon,
  UserIcon,
  ActivityIcon,
} from "@animateicons/react/lucide";
import {
  useAuditEventsList,
  type AuditRowItem,
} from "../../hooks/use-audit-events-list";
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
import type { AdminSort } from "../../model/types";

export function AuditEventsListPage() {
  const { t } = useAppTranslate();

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
    resetFilters,
  } = useTableQuery({
    defaultLimit: 10,
    defaultSort: "-created_at",
  });

  const { events, totalCount, isLoading, error, refetch } = useAuditEventsList({
    page,
    limit,
    sort: (sort as AdminSort) || "-created_at",
    action: search || (filters.action as string) || undefined,
    userUuid: (filters.user_uuid as string) || undefined,
    actorUuid: (filters.actor_uuid as string) || undefined,
  });

  const renderActionBadge = (action: string) => {
    const act = action.toUpperCase();
    if (
      act.includes("BAN") ||
      act.includes("DELETE") ||
      act.includes("REVOKE")
    ) {
      return (
        <Badge variant="destructive" className="font-mono text-xs">
          {action}
        </Badge>
      );
    }
    if (act.includes("CREATE") || act.includes("ADD")) {
      return (
        <Badge
          variant="default"
          className="bg-emerald-600 font-mono text-xs text-white"
        >
          {action}
        </Badge>
      );
    }
    if (act.includes("UPDATE") || act.includes("EDIT")) {
      return (
        <Badge
          variant="secondary"
          className="bg-blue-500 font-mono text-xs text-white"
        >
          {action}
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="font-mono text-xs">
        {action}
      </Badge>
    );
  };

  const columns: DataTableColumn<AuditRowItem>[] = useMemo(
    () => [
      {
        id: "action",
        header: t("features.security.audit.action", {
          defaultValue: "نوع عملیات",
        }),
        cell: (item) => (
          <div className="flex items-center gap-2">
            <ActivityIcon className="size-4 text-primary" />
            {renderActionBadge(item.action)}
          </div>
        ),
      },
      {
        id: "actor_uuid",
        header: t("features.security.audit.actor", {
          defaultValue: "مجری عملیات (Actor)",
        }),
        cell: (item) => (
          <Link
            to={`/users/${item.actor_uuid}`}
            {...iconAnimationProps()}
            className="flex items-center gap-1.5 font-mono text-xs font-semibold text-primary hover:text-primary/80 hover:underline"
          >
            <UserIcon className="size-3.5 text-muted-foreground" />
            {item.actor_uuid.slice(0, 8)}...
          </Link>
        ),
      },
      {
        id: "user_uuid",
        header: t("features.security.audit.targetUser", {
          defaultValue: "کاربر هدف",
        }),
        cell: (item) => (
          <Link
            to={`/users/${item.user_uuid}`}
            {...iconAnimationProps()}
            className="flex items-center gap-1.5 font-mono text-xs font-semibold text-primary hover:text-primary/80 hover:underline"
          >
            <UserIcon className="size-3.5 text-muted-foreground" />
            {item.user_uuid.slice(0, 8)}...
          </Link>
        ),
      },
      {
        id: "resource_uuid",
        header: t("features.security.audit.resourceUuid", {
          defaultValue: "شناسه منبع",
        }),
        cell: (item) => (
          <span className="font-mono text-xs text-muted-foreground">
            {item.resource_uuid ? `${item.resource_uuid.slice(0, 8)}...` : "—"}
          </span>
        ),
      },
      {
        id: "reason",
        header: t("features.security.audit.reason", {
          defaultValue: "توضیحات / دلیل",
        }),
        cell: (item) => (
          <span
            className="block max-w-sm truncate text-xs text-foreground"
            title={item.reason || ""}
          >
            {item.reason || "—"}
          </span>
        ),
      },
      {
        id: "created_at",
        header: t("features.security.audit.createdAt", {
          defaultValue: "تاریخ و زمان",
        }),
        cell: (item) => (
          <span className="text-xs" dir="ltr">
            {new Date(item.created_at).toLocaleString("fa-IR")}
          </span>
        ),
      },
    ],
    [t],
  );

  const hasActiveFilters = Boolean(
    search ||
    filters.action ||
    filters.user_uuid ||
    filters.actor_uuid ||
    sort !== "-created_at",
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <ShieldAlertIcon aria-hidden="true" className="size-4" />
          <span>{t("overview.admin", { defaultValue: "پنل مدیریت" })}</span>
          <span>/</span>
          <span>
            {t("features.security.menuTitle", { defaultValue: "امنیت" })}
          </span>
          <span>/</span>
          <span>
            {t("features.security.audit.menuTitle", {
              defaultValue: "رویدادهای امنیتی",
            })}
          </span>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {t("features.security.audit.pageTitle", {
                defaultValue: "رویدادهای امنیتی و ممیزی (Audit Log)",
              })}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {t("features.security.audit.pageDesc", {
                defaultValue:
                  "ثبت دقیق کلیه اقدامات حساس، تغییرات وضعیت کاربران و نشست‌ها برای پیگیری‌های نظارتی",
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <SearchInput
              value={search || ""}
              onChange={setSearch}
              placeholder={t("features.security.audit.searchPlaceholder", {
                defaultValue: "جستجو در نوع عملیات...",
              })}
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
                  label: t("common.sortOldest", { defaultValue: "قدیمی‌ترین" }),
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

      {/* Events Table */}
      <DataTable<AuditRowItem>
        keyExtractor={(item) => item.uuid}
        data={events ? Array.from(events) : []}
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
        emptyMessage={t("features.security.audit.empty", {
          defaultValue: "رویدادی یافت نشد.",
        })}
      />
    </div>
  );
}
