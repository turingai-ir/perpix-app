import { AREA_HUES } from "@/lib/area-hues";
import { useCallback, useState } from "react";
import {
  CpuIcon,
  CirclePlusIcon,
  LinkIcon,
  ListOrderedIcon,
} from "@animateicons/react/lucide";
import {
  useAiModelsList,
  type AiModelsRowItem,
} from "../../hooks/use-ai-models-list";
import { useAiRegistryReports } from "../../hooks/use-ai-registry-reports";
import { useAiModelActions } from "../../hooks/use-ai-model-actions";
import { AiModelFormDialog } from "./ai-model-form-dialog";
import { AiModelsOrderDialog } from "./ai-models-order-dialog";
import { AiModelImportDialog } from "./ai-model-import-dialog";
import { AiModelsFilters } from "./ai-models-filters";
import { useAiModelsColumns } from "./ai-models-columns";
import { useTableQuery } from "@/hooks/use-table-query";
import { DataTable } from "@/components/custom/data-table";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/hooks";
import type {
  AdminSort,
  AiRegistryModelOwnerEnum,
  AiRegistryModelSupportedTypesEnum,
} from "../../model/types";

export function AiModelsListPage() {
  const { t } = useAppTranslate();

  const [editingModel, setEditingModel] = useState<AiModelsRowItem | null>(
    null,
  );
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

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

  const { models, totalCount, isLoading, error, refetch } = useAiModelsList({
    page,
    limit,
    sort: (sort as AdminSort) || "-created_at",
    search,
    isActive:
      filters.is_active === true || filters.is_active === "true"
        ? true
        : filters.is_active === false || filters.is_active === "false"
          ? false
          : undefined,
    inputType:
      (filters.input_type as AiRegistryModelSupportedTypesEnum) || undefined,
    outputType:
      (filters.output_type as AiRegistryModelSupportedTypesEnum) || undefined,
    modelOwner:
      (filters.model_owner as AiRegistryModelOwnerEnum | "ALL") || "ALL",
    kind:
      filters.kind === "llm" || filters.kind === "media"
        ? filters.kind
        : undefined,
  });

  const { updateModel, isUpdatingModel } = useAiModelActions();
  const { statuses } = useAiRegistryReports();
  const countOf = (key: string) =>
    statuses.find((b) => b.key === key)?.count ?? 0;

  const handleCreateClick = () => {
    setEditingModel(null);
    setIsFormDialogOpen(true);
  };

  const handleEditClick = (model: AiModelsRowItem) => {
    setEditingModel(model);
    setIsFormDialogOpen(true);
  };

  const handleToggleActive = useCallback(
    async (model: AiModelsRowItem) => {
      try {
        await updateModel(model.uuid, { is_active: !model.is_active });
        void refetch();
      } catch {
        // toast handled in hook
      }
    },
    [updateModel, refetch],
  );

  const columns = useAiModelsColumns({
    onEdit: handleEditClick,
    onToggleActive: handleToggleActive,
    isUpdating: isUpdatingModel,
  });

  const hasActiveFilters = Boolean(
    search ||
    (filters.model_owner && filters.model_owner !== "ALL") ||
    filters.kind ||
    filters.input_type ||
    filters.output_type ||
    filters.is_active !== undefined ||
    sort !== "-created_at",
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <PageHeader
        title={t("features.ai.models.pageTitle", {
          defaultValue: "مدل‌های هوش مصنوعی (AI Models)",
        })}
        icon={<CpuIcon />}
        hue={AREA_HUES.ai}
        description={t("features.ai.models.pageDesc", {
          defaultValue:
            "مدیریت رجیستری مدل‌های هوش مصنوعی، انواع ورودی/خروجی و اتصال به ارائه‌دهندگان",
        })}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setIsImportDialogOpen(true)}
            >
              <LinkIcon className="size-4" />
              وارد کردن از JSON
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsOrderDialogOpen(true)}
            >
              <ListOrderedIcon className="size-4" />
              ترتیب نمایش
            </Button>
            <Button variant="tinted" onClick={handleCreateClick}>
              <CirclePlusIcon className="size-4" />
              {t("features.ai.models.newModel", {
                defaultValue: "مدل جدید",
              })}
            </Button>
          </>
        }
      />

      {/* Status summary */}
      <div className="flex flex-wrap gap-2 text-footnote">
        <Badge size="sm" variant="success">
          فعال: {countOf("active").toLocaleString("fa-IR")}
        </Badge>
        <Badge size="sm" variant="default">
          غیرفعال: {countOf("inactive").toLocaleString("fa-IR")}
        </Badge>
      </div>

      <AiModelsFilters
        search={search || ""}
        sort={sort || "-created_at"}
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onSearch={setSearch}
        onSort={setSort}
        onFilter={setFilter}
        onReset={resetFilters}
      />

      {/* Table */}
      <DataTable<AiModelsRowItem>
        keyExtractor={(item) => item.uuid}
        data={models ? Array.from(models) : []}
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
        emptyMessage={t("features.ai.models.empty", {
          defaultValue: "مدلی یافت نشد.",
        })}
      />

      <AiModelImportDialog
        open={isImportDialogOpen}
        onOpenChange={setIsImportDialogOpen}
        onDone={() => void refetch()}
      />

      <AiModelsOrderDialog
        open={isOrderDialogOpen}
        onOpenChange={setIsOrderDialogOpen}
        onSaved={() => void refetch()}
      />

      {/* Model Form Dialog */}
      <AiModelFormDialog
        open={isFormDialogOpen}
        onOpenChange={setIsFormDialogOpen}
        initialModel={editingModel}
        onSuccess={() => void refetch()}
      />
    </div>
  );
}
