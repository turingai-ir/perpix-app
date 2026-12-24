import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  ShieldIcon,
  LogOutIcon,
  RotateCcwIcon,
  ChartNoAxesColumnIcon,
  ListFilterIcon,
  CircleCheckIcon,
  ClockIcon,
  TriangleAlertIcon,
  UserIcon,
  CalendarIcon,
} from "@animateicons/react/lucide";
import {
  useSessionsList,
  type SessionsRowItem,
} from "../../hooks/use-sessions-list";
import { useSessionsReports } from "../../hooks/use-sessions-reports";
import { useSecurityActions } from "../../hooks/use-security-actions";
import { useTableQuery } from "@/hooks/use-table-query";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { SearchInput } from "@/components/custom/search-input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SelectField } from "@perpix/ui/components/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppTranslate } from "@/hooks";
import type { AdminSort, SecurityStatusEnum } from "../../model/types";
import { pinnedEndColumn } from "@/lib/table";

export function SessionsListPage() {
  const { t } = useAppTranslate();
  const [activeTab, setActiveTab] = useState<"list" | "reports">("list");

  // Revoke dialog state
  const [sessionToRevoke, setSessionToRevoke] =
    useState<SessionsRowItem | null>(null);
  const [isRevokeOpen, setIsRevokeOpen] = useState(false);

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

  const { sessions, totalCount, isLoading, error, refetch } = useSessionsList({
    page,
    limit,
    sort: (sort as AdminSort) || "-created_at",
    userUuid: search || (filters.user_uuid as string) || undefined,
    status: (filters.status as SecurityStatusEnum | "all") || "all",
  });

  const { reports, isLoading: isReportsLoading } = useSessionsReports({
    userUuid: (filters.user_uuid as string) || undefined,
    status: (filters.status as SecurityStatusEnum | "all") || "all",
  });

  const { revokeSession, isRevokingSession } = useSecurityActions();

  const handleRevokeClick = useCallback((session: SessionsRowItem) => {
    setSessionToRevoke(session);
    setIsRevokeOpen(true);
  }, []);

  const handleConfirmRevoke = async () => {
    if (!sessionToRevoke) return;
    try {
      await revokeSession(sessionToRevoke.user_uuid, sessionToRevoke.uuid);
      setIsRevokeOpen(false);
      setSessionToRevoke(null);
      void refetch();
    } catch {
      // toast handled in hook
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return (
          <Badge variant="default" className="gap-1 bg-emerald-600 text-white">
            <CircleCheckIcon className="size-3" />
            فعال
          </Badge>
        );
      case "revoked":
        return (
          <Badge variant="destructive" className="gap-1">
            <TriangleAlertIcon className="size-3" />
            لغو شده
          </Badge>
        );
      case "expired":
        return (
          <Badge variant="secondary" className="gap-1">
            <ClockIcon className="size-3" />
            منقضی شده
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const columns: DataTableColumn<SessionsRowItem>[] = useMemo(
    () => [
      {
        id: "user_uuid",
        header: t("features.security.sessions.user", { defaultValue: "کاربر" }),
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
        id: "uuid",
        header: t("features.security.sessions.uuid", {
          defaultValue: "شناسه نشست",
        }),
        cell: (item) => (
          <span className="font-mono text-xs text-muted-foreground">
            {item.uuid.slice(0, 12)}...
          </span>
        ),
      },
      {
        id: "status",
        header: t("features.security.sessions.status", {
          defaultValue: "وضعیت",
        }),
        cell: (item) => renderStatusBadge(item.status),
      },
      {
        id: "created_at",
        header: t("features.security.sessions.createdAt", {
          defaultValue: "تاریخ شروع",
        }),
        cell: (item) => (
          <span className="text-xs" dir="ltr">
            {new Date(item.created_at).toLocaleString("fa-IR")}
          </span>
        ),
      },
      {
        id: "expires_at",
        header: t("features.security.sessions.expiresAt", {
          defaultValue: "زمان انقضا",
        }),
        cell: (item) => (
          <span className="text-xs" dir="ltr">
            {new Date(item.expires_at).toLocaleString("fa-IR")}
          </span>
        ),
      },
      {
        id: "revoked_at",
        header: t("features.security.sessions.revokedAt", {
          defaultValue: "زمان لغو",
        }),
        cell: (item) => (
          <span className="text-xs text-muted-foreground" dir="ltr">
            {item.revoked_at
              ? new Date(item.revoked_at).toLocaleString("fa-IR")
              : "—"}
          </span>
        ),
      },
      {
        id: "actions",
        ...pinnedEndColumn(),
        header: "",
        cell: (item) => (
          <div className="flex justify-end">
            <Button
              variant="destructive"
              size="sm"
              disabled={item.status.toLowerCase() !== "active"}
              onClick={() => handleRevokeClick(item)}
              className="h-7 gap-1 text-xs"
            >
              <LogOutIcon className="size-3" />
              {t("features.security.sessions.revoke", {
                defaultValue: "لغو نشست",
              })}
            </Button>
          </div>
        ),
      },
    ],
    [handleRevokeClick, t],
  );

  const hasActiveFilters = Boolean(
    search ||
    filters.user_uuid ||
    (filters.status && filters.status !== "all") ||
    sort !== "-created_at",
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div>
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <ShieldIcon aria-hidden="true" className="size-4" />
          <span>{t("overview.admin", { defaultValue: "پنل مدیریت" })}</span>
          <span>/</span>
          <span>
            {t("features.security.menuTitle", { defaultValue: "امنیت" })}
          </span>
          <span>/</span>
          <span>
            {t("features.security.sessions.menuTitle", {
              defaultValue: "نشست‌ها",
            })}
          </span>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {t("features.security.sessions.pageTitle", {
                defaultValue: "مدیریت نشست‌های کاربران",
              })}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {t("features.security.sessions.pageDesc", {
                defaultValue:
                  "مشاهده کلیه نشست‌های فعال، منقضی یا لغو شده و قابلیت پایان دادن اجباری به نشست",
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
          {t("features.security.sessions.tabs.list", {
            defaultValue: "لیست نشست‌ها",
          })}
        </Button>
        <Button
          variant={activeTab === "reports" ? "default" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("reports")}
          className="cursor-pointer gap-2"
        >
          <ChartNoAxesColumnIcon className="size-4" />
          {t("features.security.sessions.tabs.reports", {
            defaultValue: "گزارش نشست‌ها",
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
                  placeholder={t("features.security.sessions.searchPlaceholder", {
                    defaultValue: "شناسه کاربر (UserIcon UUID)...",
                  })}
                />
              </div>

              <div>
                <SelectField
                  aria-label={t("features.security.sessions.statusLabel", {
                    defaultValue: "وضعیت نشست",
                  })}
                  value={(filters.status as string) || "all"}
                  onValueChange={(val) => setFilter("status", val ?? "all")}
                  options={[
                    {
                      value: "all",
                      label: t("features.security.status.all", {
                        defaultValue: "همه وضعیت‌ها",
                      }),
                    },
                    { value: "active", label: "فعال (Active)" },
                    { value: "revoked", label: "لغو شده (Revoked)" },
                    { value: "expired", label: "منقضی شده (Expired)" },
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

          {/* Sessions Table */}
          <DataTable<SessionsRowItem>
            keyExtractor={(item) => item.uuid}
            data={sessions ? Array.from(sessions) : []}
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
            emptyMessage={t("features.security.sessions.empty", {
              defaultValue: "نشستی یافت نشد.",
            })}
          />
        </div>
      )}

      {activeTab === "reports" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">
                {t("features.security.sessions.reports.dailyTitle", {
                  defaultValue: "آمار و روند ثبت نشست‌ها",
                })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isReportsLoading ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  در حال دریافت گزارش...
                </div>
              ) : reports.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">
                  داده‌ای برای نمایش موجود نیست.
                </div>
              ) : (
                <div className="space-y-2">
                  {reports.slice(0, 15).map((b, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg border p-3 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <CalendarIcon className="size-4 text-muted-foreground" />
                        <span className="font-mono" dir="ltr">
                          {b.key}
                        </span>
                      </div>
                      <span className="font-mono text-sm font-bold">
                        {b.count.toLocaleString("fa-IR")} نشست
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Revoke Session Dialog */}
      <ConfirmDialog
        open={isRevokeOpen}
        onOpenChange={setIsRevokeOpen}
        title={t("features.security.sessions.revokeConfirmTitle", {
          defaultValue: "تأیید لغو نشست کاربر",
        })}
        description={
          sessionToRevoke
            ? `آیا از ابطال و لغو این نشست برای کاربر "${sessionToRevoke.user_uuid.slice(0, 8)}..." اطمینان دارید؟ کاربر بلافاصله از سیستم خارج خواهد شد.`
            : ""
        }
        confirmText={t("features.security.sessions.revoke", {
          defaultValue: "لغو نشست",
        })}
        cancelText={t("common.cancel", { defaultValue: "انصراف" })}
        variant="destructive"
        isLoading={isRevokingSession}
        onConfirm={() => void handleConfirmRevoke()}
      />
    </div>
  );
}
