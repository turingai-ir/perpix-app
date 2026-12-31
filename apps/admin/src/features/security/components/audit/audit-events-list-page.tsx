import { useMemo } from "react";
import { Link } from "react-router";
import { PageHeader } from "@perpix/ui/components/page-header";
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
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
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
        <Badge size="sm" variant="destructive" className="font-mono">
          {action}
        </Badge>
      );
    }
    if (act.includes("CREATE") || act.includes("ADD")) {
      return (
        <Badge size="sm" variant="success" className="font-mono">
          {action}
        </Badge>
      );
    }
    if (act.includes("UPDATE") || act.includes("EDIT")) {
      return (
        <Badge size="sm" variant="info" className="font-mono">
          {action}
        </Badge>
      );
    }
    return (
      <Badge size="sm" variant="outline" className="font-mono">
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
            className="flex items-center gap-2 font-mono text-footnote font-semibold text-primary hover:text-primary/80 hover:underline"
          >
            <UserIcon className="size-4 text-muted-foreground" />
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
            className="flex items-center gap-2 font-mono text-footnote font-semibold text-primary hover:text-primary/80 hover:underline"
          >
            <UserIcon className="size-4 text-muted-foreground" />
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
          <span className="font-mono text-footnote text-muted-foreground">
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
            className="block max-w-sm truncate text-footnote text-foreground"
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
          <span className="text-footnote" dir="ltr">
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
      <PageHeader
        title={t("features.security.audit.pageTitle", {
          defaultValue: "رویدادهای امنیتی و ممیزی (Audit Log)",
        })}
        icon={<ShieldAlertIcon />}
        description={t("features.security.audit.pageDesc", {
          defaultValue:
            "ثبت دقیق کلیه اقدامات حساس، تغییرات وضعیت کاربران و نشست‌ها برای پیگیری‌های نظارتی",
        })}
      />

      {/* Filters Bar */}
      <div className="space-y-3 rounded-card glass-flat p-4">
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
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-footnote">
            <span className="text-muted-foreground">
              {t("common.filtersApplied", {
                defaultValue: "فیلترها اعمال شده‌اند",
              })}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="text-muted-foreground hover:text-foreground"
            >
              <RotateCcwIcon className="size-4" />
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
