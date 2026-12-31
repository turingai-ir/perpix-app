import { AREA_HUES } from "@/lib/area-hues";
import { useCallback, useMemo, useState } from "react";
import {
  PackageIcon,
  CirclePlusIcon,
  SquarePenIcon,
  RotateCcwIcon,
  CircleCheckIcon,
  CircleXIcon,
  StarIcon,
  CheckIcon,
} from "@animateicons/react/lucide";
import { usePlansList, type PlansRowItem } from "../hooks/use-plans-list";
import { useSubscriptionActions } from "../hooks/use-subscription-actions";
import { PlanFormDialog } from "./plan-form-dialog";
import { useTableQuery } from "@/hooks/use-table-query";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { SearchInput } from "@/components/custom/search-input";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { SelectField } from "@perpix/ui/components/select";
import { useAppTranslate } from "@/hooks";
import { UsdmicroAmount } from "@/components/custom/usdmicro-amount";
import {
  SUBSCRIPTION_KIND_LABELS,
  type AdminSort,
  type SubscriptionKind,
} from "../model/types";
import { hasStudioScopes } from "../model/plan-settings";
import { pinnedEndColumn } from "@/lib/table";

const faNumber = (val: number) => new Intl.NumberFormat("fa-IR").format(val);

export function PlansListPage() {
  const { t } = useAppTranslate();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PlansRowItem | null>(null);

  const {
    page,
    limit,
    offset,
    sort,
    search,
    filters,
    setPage,
    setLimit,
    setSearch,
    setFilter,
    resetFilters,
  } = useTableQuery<{
    is_active?: boolean;
    is_default?: boolean;
    kind?: SubscriptionKind;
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
      is_active: filters.is_active,
      is_default: filters.is_default,
      kind: filters.kind,
    }),
    [offset, limit, sort, search, filters],
  );

  const { data, isPending, isError, error, refetch } =
    usePlansList(queryParams);
  const { updatePlan, isUpdatingPlan } = useSubscriptionActions();

  const hasActiveFilters = Boolean(
    search ||
    filters.is_active !== undefined ||
    filters.is_default !== undefined ||
    filters.kind !== undefined ||
    sort !== "-created_at",
  );

  const handleCreateClick = () => {
    setEditingPlan(null);
    setIsDialogOpen(true);
  };

  const handleEditClick = (plan: PlansRowItem) => {
    setEditingPlan(plan);
    setIsDialogOpen(true);
  };

  const handleToggleActive = useCallback(
    async (plan: PlansRowItem) => {
      try {
        await updatePlan({
          planUuid: plan.uuid,
          body: {
            is_active: !plan.is_active,
          },
        });
        void refetch();
      } catch {
        // toast handled in hook
      }
    },
    [updatePlan, refetch],
  );

  const columns: DataTableColumn<PlansRowItem>[] = useMemo(
    () => [
      {
        id: "name",
        header: t("features.subscriptions.plans.columns.name", {
          defaultValue: "نام و عنوان پلن",
        }),
        cell: (item) => (
          <div className="space-y-1">
            <span className="block text-body font-bold text-foreground">
              {item.display_name || item.name}
            </span>
            <div className="flex items-center gap-2">
              <code className="font-mono text-footnote text-muted-foreground">
                {item.name}
              </code>
              {item.is_recommended && (
                <Badge size="sm" variant="info">
                  <StarIcon className="size-2 fill-white" />
                  {t("features.subscriptions.plans.recommended", {
                    defaultValue: "پیشنهادی",
                  })}
                </Badge>
              )}
              <Badge size="sm" variant="subtle">
                {SUBSCRIPTION_KIND_LABELS[item.kind]}
              </Badge>
              {item.is_default && (
                <Badge
                  size="sm"
                  variant="outline"
                  className="border-primary/30 text-primary"
                >
                  {t("features.subscriptions.plans.default", {
                    defaultValue: "پیش‌فرض",
                  })}
                </Badge>
              )}
            </div>
          </div>
        ),
      },
      {
        id: "duration_days",
        header: t("features.subscriptions.plans.columns.duration", {
          defaultValue: "مدت اعتبار",
        }),
        cell: (item) => (
          <span className="text-footnote font-semibold">
            {faNumber(item.duration_days ?? 30)} روز
          </span>
        ),
      },
      {
        id: "prices",
        header: t("features.subscriptions.plans.columns.prices", {
          defaultValue: "قیمت ریالی",
        }),
        cell: (item) => (
          <div className="space-y-1 font-mono text-footnote">
            {item.discounted_price_irr ? (
              <div className="flex items-center gap-2">
                <span className="font-bold text-success">
                  {faNumber(item.discounted_price_irr)} ریال
                </span>
                {item.base_price_irr &&
                  item.base_price_irr !== item.discounted_price_irr && (
                    <span className="text-caption text-muted-foreground line-through">
                      {faNumber(item.base_price_irr)}
                    </span>
                  )}
              </div>
            ) : item.base_price_irr ? (
              <span className="font-medium">
                {faNumber(item.base_price_irr)} ریال
              </span>
            ) : (
              <span className="text-muted-foreground">رایگان</span>
            )}
          </div>
        ),
      },
      {
        id: "gift",
        header: t("features.subscriptions.plans.columns.gift", {
          defaultValue: "شارژ اولیه",
        }),
        cell: (item) =>
          item.balance_gift_amount_usdmicro ? (
            <UsdmicroAmount
              value={item.balance_gift_amount_usdmicro}
              className="text-footnote"
            />
          ) : (
            <span className="text-footnote text-muted-foreground">—</span>
          ),
      },
      {
        id: "studio",
        header: t("features.subscriptions.plans.columns.studio", {
          defaultValue: "استودیو",
        }),
        cell: (item) =>
          hasStudioScopes(Array.from(item.scopes)) ? (
            <span className="flex flex-col gap-1 text-footnote font-semibold">
              <span>
                {!item.settings.studio?.caption_preset_limit
                  ? t("features.subscriptions.plans.columns.unlimited", {
                      defaultValue: "نامحدود",
                    })
                  : faNumber(item.settings.studio.caption_preset_limit)}{" "}
                {t("features.subscriptions.plans.columns.studioPresets", {
                  defaultValue: "قالب ذخیره‌شده",
                })}
              </span>
              <span>
                {!item.settings.studio?.transcript_daily_limit
                  ? t("features.subscriptions.plans.columns.unlimited", {
                      defaultValue: "نامحدود",
                    })
                  : faNumber(item.settings.studio.transcript_daily_limit)}{" "}
                {t("features.subscriptions.plans.columns.studioTranscripts", {
                  defaultValue: "زیرنویس در روز",
                })}
              </span>
            </span>
          ) : (
            <span className="text-footnote text-muted-foreground">—</span>
          ),
      },
      {
        id: "status",
        header: t("features.subscriptions.plans.columns.status", {
          defaultValue: "وضعیت",
        }),
        cell: (item) =>
          item.is_active ? (
            <Badge size="sm" variant="success">
              <CircleCheckIcon className="size-3" />
              {t("features.subscriptions.plans.active", {
                defaultValue: "فعال",
              })}
            </Badge>
          ) : (
            <Badge size="sm" variant="default">
              <CircleXIcon className="size-3" />
              {t("features.subscriptions.plans.inactive", {
                defaultValue: "غیرفعال",
              })}
            </Badge>
          ),
      },
      {
        id: "actions",
        ...pinnedEndColumn("text-center"),
        header: t("common.actions", { defaultValue: "عملیات" }),
        cell: (item) => (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEditClick(item)}
              aria-label="ویرایش پلن"
            >
              <SquarePenIcon className="size-4" />
              {t("common.edit", { defaultValue: "ویرایش" })}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              disabled={isUpdatingPlan}
              onClick={() => handleToggleActive(item)}
              aria-label="تغییر وضعیت فعال‌بودن"
              className="text-muted-foreground hover:text-foreground"
            >
              {item.is_active ? (
                <>
                  <CircleXIcon className="size-4 text-destructive" />
                  غیرفعال‌سازی
                </>
              ) : (
                <>
                  <CheckIcon className="size-4 text-success" />
                  فعال‌سازی
                </>
              )}
            </Button>
          </div>
        ),
      },
    ],
    [handleToggleActive, isUpdatingPlan, t],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <PageHeader
        title={t("features.subscriptions.plans.title", {
          defaultValue: "مدیریت پلن‌های اشتراکی",
        })}
        icon={<PackageIcon />}
        hue={AREA_HUES.finance}
        description={t("features.subscriptions.plans.description", {
          defaultValue:
            "تعریف و ویرایش پلن‌ها، قیمت‌گذاری، تعیین مدت اعتبار و سهمیه ابزارهای هوش مصنوعی",
        })}
        actions={
          <Button
            variant="tinted"
            onClick={handleCreateClick}
            className="shadow-xs"
          >
            <CirclePlusIcon className="size-4" />
            {t("features.subscriptions.plans.createNew", {
              defaultValue: "افزودن پلن جدید",
            })}
          </Button>
        }
      />

      {/* Filter Bar */}
      <div className="space-y-4 rounded-card glass-flat p-4 shadow-2xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div>
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t("features.subscriptions.plans.searchPlaceholder", {
                defaultValue: "جستجو در نام و توضیحات پلن...",
              })}
            />
          </div>

          {/* Active Filter */}
          <div>
            <SelectField
              aria-label="وضعیت پلن"
              value={
                filters.is_active === undefined
                  ? "all"
                  : filters.is_active
                    ? "true"
                    : "false"
              }
              onValueChange={(val) =>
                setFilter(
                  "is_active",
                  !val || val === "all" ? undefined : val === "true",
                )
              }
              options={[
                { value: "all", label: "همه وضعیت‌ها" },
                { value: "true", label: "فقط پلن‌های فعال" },
                { value: "false", label: "فقط پلن‌های غیرفعال" },
              ]}
              popupVariant="flat"
            />
          </div>

          <div>
            <SelectField
              aria-label="نوع اشتراک"
              value={filters.kind ?? "all"}
              onValueChange={(val) =>
                setFilter(
                  "kind",
                  !val || val === "all" ? undefined : (val as SubscriptionKind),
                )
              }
              options={[
                { value: "all", label: "همه انواع" },
                { value: "core", label: SUBSCRIPTION_KIND_LABELS.core },
                { value: "caption", label: SUBSCRIPTION_KIND_LABELS.caption },
              ]}
              popupVariant="flat"
            />
          </div>

          {/* Default Filter */}
          <div>
            <SelectField
              aria-label="پلن پیش‌فرض"
              value={
                filters.is_default === undefined
                  ? "all"
                  : filters.is_default
                    ? "true"
                    : "false"
              }
              onValueChange={(val) =>
                setFilter(
                  "is_default",
                  !val || val === "all" ? undefined : val === "true",
                )
              }
              options={[
                { value: "all", label: "همه پلن‌ها (عادی و پیش‌فرض)" },
                { value: "true", label: "فقط پلن پیش‌فرض" },
              ]}
              popupVariant="flat"
            />
          </div>
        </div>

        {/* Active Filters and Reset */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <span className="text-footnote text-muted-foreground">
              {t("features.subscriptions.filters.activeFiltersApplied", {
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
              {t("features.subscriptions.filters.reset", {
                defaultValue: "پاک کردن همه فیلترها",
              })}
            </Button>
          </div>
        )}
      </div>

      {/* Plans Table */}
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
          onPageChange: setPage,
          onLimitChange: setLimit,
        }}
      />

      {/* Plan Form Modal (Create / SquarePenIcon) */}
      <PlanFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialPlan={editingPlan}
        onSuccess={() => {
          void refetch();
        }}
      />
    </div>
  );
}
