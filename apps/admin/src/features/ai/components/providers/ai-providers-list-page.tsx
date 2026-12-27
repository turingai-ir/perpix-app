import { AREA_HUES } from "@/lib/area-hues";
import { useCallback, useMemo, useState } from "react";
import {
  ServerIcon,
  CirclePlusIcon,
  SquarePenIcon,
  RotateCcwIcon,
  CircleXIcon,
  KeyIcon,
  PowerIcon,
} from "@animateicons/react/lucide";
import {
  useAiProvidersList,
  type AiProvidersRowItem,
} from "../../hooks/use-ai-providers-list";
import { AiProviderFormDialog } from "./ai-provider-form-dialog";
import { useAiProviderActions } from "../../hooks/use-ai-provider-actions";
import { providerAvailability } from "../../model/provider-availability";
import { useTableQuery } from "@/hooks/use-table-query";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { CopyableUuid } from "@/components/custom/copyable-uuid";
import { SearchInput } from "@/components/custom/search-input";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { SelectField } from "@perpix/ui/components/select";
import { useAppTranslate } from "@/hooks";
import type { AdminSort } from "../../model/types";
import { pinnedEndColumn } from "@/lib/table";

export function AiProvidersListPage() {
  const { t } = useAppTranslate();

  const [editingProvider, setEditingProvider] =
    useState<AiProvidersRowItem | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const {
    page,
    limit,
    sort,
    search,
    setPage,
    setLimit,
    setSort,
    setSearch,
    resetFilters,
  } = useTableQuery({
    defaultLimit: 10,
    defaultSort: "-created_at",
  });

  const { providers, totalCount, isLoading, error, refetch } =
    useAiProvidersList({
      page,
      limit,
      sort: (sort as AdminSort) || "-created_at",
      search,
    });

  const handleCreateClick = () => {
    setEditingProvider(null);
    setIsDialogOpen(true);
  };

  const handleEditClick = (provider: AiProvidersRowItem) => {
    setEditingProvider(provider);
    setIsDialogOpen(true);
  };

  const { reenableProvider, isReenablingProvider } = useAiProviderActions();
  const handleReenableClick = useCallback(
    async (provider: AiProvidersRowItem) => {
      try {
        await reenableProvider(provider.uuid);
        void refetch();
      } catch {
        // toast handled in hook
      }
    },
    [reenableProvider, refetch],
  );

  const columns: DataTableColumn<AiProvidersRowItem>[] = useMemo(
    () => [
      {
        id: "name",
        header: t("features.ai.providers.columns.name", {
          defaultValue: "نام ارائه‌دهنده",
        }),
        cell: (item) => (
          <div className="space-y-1">
            <span className="block text-footnote font-bold text-foreground">
              {item.display_name || item.name}
            </span>
            <code className="block font-mono text-caption text-muted-foreground">
              {item.name}
            </code>
            <CopyableUuid value={item.uuid} />
          </div>
        ),
      },
      {
        id: "has_api_key",
        header: t("features.ai.providers.columns.hasKey", {
          defaultValue: "وضعیت کلید API",
        }),
        cell: (item) =>
          item.has_api_key ? (
            <Badge size="sm" variant="success">
              <KeyIcon className="size-3" />
              تنظیم شده
            </Badge>
          ) : (
            <Badge size="sm" variant="subtle" className="text-muted-foreground">
              <CircleXIcon className="size-3" />
              تنظیم نشده
            </Badge>
          ),
      },
      {
        id: "unavailable_reason",
        header: t("features.ai.providers.columns.availability", {
          defaultValue: "وضعیت مسیردهی",
        }),
        cell: (item) => {
          const view = providerAvailability(item.unavailable_reason);
          return (
            <Badge size="sm" variant={view.variant} title={view.hint}>
              {view.label}
            </Badge>
          );
        },
      },
      {
        id: "created_at",
        header: t("features.ai.providers.columns.createdAt", {
          defaultValue: "تاریخ ثبت",
        }),
        cell: (item) => (
          <span className="text-footnote text-muted-foreground" dir="ltr">
            {new Date(item.created_at).toLocaleString("fa-IR")}
          </span>
        ),
      },
      {
        id: "actions",
        ...pinnedEndColumn(),
        header: "",
        cell: (item) => (
          <div className="flex items-center justify-end gap-2">
            {item.unavailable_reason && (
              <Button
                variant="outline"
                size="sm"

                disabled={isReenablingProvider}
                title={t("features.ai.providers.reenableHint", {
                  defaultValue:
                    "معمولاً لازم نیست: با اولین درخواست موفق خودکار فعال می‌شود.",
                })}
                onClick={() => void handleReenableClick(item)}
              >
                <PowerIcon className="size-4" />
                {t("features.ai.providers.reenable", {
                  defaultValue: "فعال‌سازی دستی",
                })}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"

              onClick={() => handleEditClick(item)}
            >
              <SquarePenIcon className="size-4" />
              {t("common.edit", { defaultValue: "ویرایش" })}
            </Button>
          </div>
        ),
      },
    ],
    [t, isReenablingProvider, handleReenableClick],
  );

  const hasActiveFilters = Boolean(search || sort !== "-created_at");

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <PageHeader
        title={t("features.ai.providers.pageTitle", {
          defaultValue: "ارائه‌دهندگان هوش مصنوعی (AI Providers)",
        })}
        icon={<ServerIcon />}
        hue={AREA_HUES.ai}
        description={t("features.ai.providers.pageDesc", {
          defaultValue:
            "مدیریت کلیدهای API و اتصال به سرویس‌دهنده‌های بالادست مثل OpenAI، Google و Runware",
        })}
        actions={
          <Button
            variant="tinted"
            onClick={handleCreateClick}
            className="self-start sm:self-auto"
          >
            <CirclePlusIcon className="size-4" />
            {t("features.ai.providers.newProvider", {
              defaultValue: "افزودن ارائه‌دهنده",
            })}
          </Button>
        }
      />

      {/* Filters */}
      <div className="space-y-3 rounded-card glass-flat p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <SearchInput
              value={search || ""}
              onChange={setSearch}
              placeholder={t("features.ai.providers.searchPlaceholder", {
                defaultValue: "جستجو در ارائه‌دهندگان...",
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

      {/* Table */}
      <DataTable<AiProvidersRowItem>
        keyExtractor={(item) => item.uuid}
        data={providers ? Array.from(providers) : []}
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
        emptyMessage={t("features.ai.providers.empty", {
          defaultValue: "ارائه‌دهنده‌ای یافت نشد.",
        })}
      />

      {/* Dialog */}
      <AiProviderFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialProvider={editingProvider}
        onSuccess={() => void refetch()}
      />
    </div>
  );
}
