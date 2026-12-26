import { useMemo, useState } from "react";
import { Link } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  UsersIcon,
  CopyIcon,
  CheckIcon,
  EyeIcon,
  ShieldCheckIcon,
  ShieldAlertIcon,
  UserCheckIcon,
  UserXIcon,
  RotateCcwIcon,
  ChartNoAxesColumnIcon,
} from "@animateicons/react/lucide";
import { useUsersList, type UsersRowItem } from "../hooks/use-users-list";
import { useUsersReports } from "../hooks/use-users-reports";
import { ReportBucketList } from "@/components/custom/report-bucket-list";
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
import { cn } from "@/lib/utils";
import type { UserRole, AdminSort } from "../model/types";
import { pinnedEndColumn } from "@/lib/table";

const formatDate = (isoString: string) => {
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

export function UsersListPage() {
  const { t } = useAppTranslate();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showStats, setShowStats] = useState(false);
  const reports = useUsersReports();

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
    role?: UserRole;
    is_active?: boolean;
    is_verified?: boolean;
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
      role: filters.role,
      is_active: filters.is_active,
      is_verified: filters.is_verified,
    }),
    [offset, limit, sort, search, filters],
  );

  const { data, isPending, isError, error, refetch } =
    useUsersList(queryParams);

  const handleCopy = (text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const hasActiveFilters = Boolean(
    search ||
    filters.role ||
    filters.is_active !== undefined ||
    filters.is_verified !== undefined ||
    sort !== "-created_at",
  );

  const columns: DataTableColumn<UsersRowItem>[] = useMemo(
    () => [
      {
        id: "name_phone",
        header: t("features.users.columns.user", { defaultValue: "کاربر" }),
        cell: (user) => (
          <div className="flex min-w-[160px] flex-col gap-1">
            <span className="font-semibold text-foreground">
              {user.name ||
                t("common.emptyTitle", { defaultValue: "بدون نام" })}
            </span>
            <span
              dir="ltr"
              className="text-right font-mono text-xs text-muted-foreground"
            >
              {user.phone_number}
            </span>
            {user.email && (
              <span
                dir="ltr"
                className="max-w-[200px] truncate text-right text-caption text-muted-foreground/80"
              >
                {user.email}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "user_uuid",
        header: t("features.users.columns.uuid", {
          defaultValue: "شناسه کاربری",
        }),
        cell: (user) => {
          const isCopied = copiedId === user.user_uuid;
          return (
            <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <span title={user.user_uuid}>
                {user.user_uuid.slice(0, 8)}…{user.user_uuid.slice(-4)}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(user.user_uuid)}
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
        id: "role_scopes",
        header: t("features.users.columns.role", {
          defaultValue: "نقش / دسترسی‌ها",
        }),
        cell: (user) => {
          const scopes = user.scopes
            ? Array.from(user.scopes as unknown as ArrayLike<string>)
            : [];
          const isSuperadmin = scopes.includes("superadmin");
          const isAdmin = scopes.includes("admin") || isSuperadmin;

          return (
            <div className="flex flex-wrap items-center gap-1">
              {isSuperadmin ? (
                <Badge
                  variant="default"
                  className="gap-1 bg-amber-600 text-white hover:bg-amber-600"
                >
                  <ShieldAlertIcon className="size-3" />
                  {t("features.users.roles.superadmin", {
                    defaultValue: "مدیر ارشد",
                  })}
                </Badge>
              ) : isAdmin ? (
                <Badge variant="default" className="gap-1">
                  <ShieldCheckIcon className="size-3" />
                  {t("features.users.roles.admin", { defaultValue: "مدیر" })}
                </Badge>
              ) : (
                <Badge variant="secondary">
                  {t("features.users.roles.user", {
                    defaultValue: "کاربر عادی",
                  })}
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        id: "status",
        header: t("features.users.columns.status", {
          defaultValue: "وضعیت حساب",
        }),
        cell: (user) =>
          user.is_active ? (
            <Badge variant="success" className="gap-1">
              <UserCheckIcon className="size-3" />
              {t("features.users.statuses.active", { defaultValue: "فعال" })}
            </Badge>
          ) : (
            <Badge variant="destructive" className="gap-1">
              <UserXIcon className="size-3" />
              {t("features.users.statuses.banned", { defaultValue: "مسدود" })}
            </Badge>
          ),
      },
      {
        id: "verification",
        header: t("features.users.columns.verified", {
          defaultValue: "تأیید شماره",
        }),
        cell: (user) =>
          user.is_verified ? (
            <Badge
              variant="outline"
              className="border-emerald-500/30 text-emerald-600"
            >
              {t("features.users.verified.yes", { defaultValue: "تأیید شده" })}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="border-border text-muted-foreground"
            >
              {t("features.users.verified.no", { defaultValue: "تأیید نشده" })}
            </Badge>
          ),
      },
      {
        id: "created_at",
        header: t("features.users.columns.createdAt", {
          defaultValue: "تاریخ عضویت",
        }),
        cell: (user) => (
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            {formatDate(user.created_at)}
          </span>
        ),
      },
      {
        id: "actions",
        ...pinnedEndColumn("text-left"),
        header: t("features.users.columns.actions", { defaultValue: "عملیات" }),
        cell: (user) => (
          <Link
            to={`/users/${user.user_uuid}`}
            {...iconAnimationProps()}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5 text-xs",
            )}
          >
            <EyeIcon className="size-3.5" />
            {t("features.users.actions.viewDetail", { defaultValue: "جزئیات" })}
          </Link>
        ),
      },
    ],
    [copiedId, t],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <UsersIcon aria-hidden="true" className="size-4" />
            <span>{t("overview.admin", { defaultValue: "پنل مدیریت" })}</span>
            <span>/</span>
            <span className="font-medium text-foreground">
              {t("features.users.title", { defaultValue: "کاربران" })}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("features.users.title", { defaultValue: "مدیریت کاربران" })}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("features.users.description", {
              defaultValue: "مشاهده، جست‌وجو و مدیریت حساب‌های کاربری و دسترسی‌ها",
            })}
          </p>
        </div>
        <Button
          variant={showStats ? "default" : "outline"}
          size="sm"
          className="gap-1.5"
          aria-expanded={showStats}
          onClick={() => setShowStats((v) => !v)}
        >
          <ChartNoAxesColumnIcon className="size-4" />
          {t("features.users.stats", { defaultValue: "آمار کاربران" })}
        </Button>
      </div>

      {showStats && (
        <div className="grid gap-4 md:grid-cols-3">
          <ReportBucketList
            title="ثبت‌نام روزانه"
            buckets={reports.daily}
            isLoading={reports.isLoading}
            unit="کاربر"
            maxItems={14}
          />
          <ReportBucketList
            title="وضعیت حساب"
            buckets={reports.statuses}
            isLoading={reports.isLoading}
            labelFor={(key) =>
              key === "active" ? "فعال" : key === "banned" ? "مسدود" : key
            }
          />
          <ReportBucketList
            title="وضعیت تأیید"
            buckets={reports.verification}
            isLoading={reports.isLoading}
            labelFor={(key) =>
              key === "verified"
                ? "تأیید شده"
                : key === "unverified"
                  ? "تأیید نشده"
                  : key
            }
          />
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {/* Search */}
          <div className="lg:col-span-2">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t("features.users.filters.searchPlaceholder", {
                defaultValue: "جستجو با نام، شماره همراه یا شناسه...",
              })}
            />
          </div>

          {/* Role Filter */}
          <div>
            <SelectField
              aria-label={t("features.users.filters.roleLabel", {
                defaultValue: "نقش",
              })}
              value={filters.role || "all"}
              onValueChange={(val) => setFilter("role", val ?? "all")}
              options={[
                {
                  value: "all",
                  label: t("features.users.filters.allRoles", {
                    defaultValue: "همه نقش‌ها",
                  }),
                },
                {
                  value: "user",
                  label: t("features.users.roles.user", {
                    defaultValue: "کاربر عادی",
                  }),
                },
                {
                  value: "admin",
                  label: t("features.users.roles.admin", {
                    defaultValue: "مدیر",
                  }),
                },
                {
                  value: "superadmin",
                  label: t("features.users.roles.superadmin", {
                    defaultValue: "مدیر ارشد",
                  }),
                },
              ]}
              popupVariant="flat"
            />
          </div>

          {/* Status Filter */}
          <div>
            <SelectField
              aria-label={t("features.users.filters.statusLabel", {
                defaultValue: "وضعیت کاربر",
              })}
              value={
                filters.is_active === undefined
                  ? "all"
                  : String(filters.is_active)
              }
              onValueChange={(val) => setFilter("is_active", val ?? "all")}
              options={[
                {
                  value: "all",
                  label: t("features.users.filters.allStatuses", {
                    defaultValue: "همه وضعیت‌ها",
                  }),
                },
                {
                  value: "true",
                  label: t("features.users.statuses.active", {
                    defaultValue: "فعال",
                  }),
                },
                {
                  value: "false",
                  label: t("features.users.statuses.banned", {
                    defaultValue: "مسدود",
                  }),
                },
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
                  label: t("features.users.filters.sortNewest", {
                    defaultValue: "جدیدترین ابتدا",
                  }),
                },
                {
                  value: "created_at",
                  label: t("features.users.filters.sortOldest", {
                    defaultValue: "قدیمی‌ترین ابتدا",
                  }),
                },
              ]}
              popupVariant="flat"
            />
          </div>
        </div>

        {/* Active Filters Clear Button */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs">
            <span className="text-muted-foreground">
              {t("features.users.filters.activeFiltersApplied", {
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
              {t("features.users.filters.reset", {
                defaultValue: "پاک کردن همه فیلترها",
              })}
            </Button>
          </div>
        )}
      </div>

      {/* UsersIcon Data Table */}
      <DataTable
        columns={columns}
        data={data?.items ? Array.from(data.items) : undefined}
        isLoading={isPending}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => {
          void refetch();
        }}
        keyExtractor={(user) => user.user_uuid}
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
