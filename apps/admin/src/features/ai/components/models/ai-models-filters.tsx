import { RotateCcwIcon } from "@animateicons/react/lucide";
import { SearchInput } from "@/components/custom/search-input";
import { Button } from "@/components/ui/button";
import { SelectField } from "@perpix/ui/components/select";
import { useAppTranslate } from "@/hooks";
import { aiRegistryModelOwnerEnumValues } from "@/services/api/api";

type FilterValue = string | boolean | undefined;

interface AiModelsFiltersProps {
  search: string;
  sort: string;
  filters: Record<string, unknown>;
  hasActiveFilters: boolean;
  onSearch: (value: string) => void;
  onSort: (value: string) => void;
  onFilter: (key: string, value: FilterValue) => void;
  onReset: () => void;
}

const MODEL_TYPE_OPTIONS = [
  { value: "VIDEO", label: "ویدیو (VIDEO)" },
  { value: "IMAGE", label: "تصویر (IMAGE)" },
  { value: "AUDIO", label: "صدا (AUDIO)" },
  { value: "TEXT", label: "متن (TEXT)" },
];

export function AiModelsFilters({
  search,
  sort,
  filters,
  hasActiveFilters,
  onSearch,
  onSort,
  onFilter,
  onReset,
}: AiModelsFiltersProps) {
  const { t } = useAppTranslate();
  return (
    <div className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <SearchInput
            value={search}
            onChange={onSearch}
            placeholder={t("features.ai.models.searchPlaceholder", {
              defaultValue: "جستجو در مدل‌ها...",
            })}
          />
        </div>

        <div>
          <SelectField
            aria-label="مالک مدل"
            value={(filters.model_owner as string) || "ALL"}
            onValueChange={(val) =>
              onFilter("model_owner", !val || val === "ALL" ? "" : val)
            }
            options={[
              { value: "ALL", label: "همه مالکان (Owners)" },
              ...aiRegistryModelOwnerEnumValues.map((owner) => ({
                value: owner,
                label: owner,
              })),
            ]}
            popupVariant="flat"
          />
        </div>

        <div>
          <SelectField
            aria-label="نوع مدل"
            value={(filters.kind as string) || "ALL"}
            onValueChange={(val) =>
              onFilter("kind", !val || val === "ALL" ? "" : val)
            }
            options={[
              { value: "ALL", label: "همه انواع (LLM و رسانه)" },
              { value: "llm", label: "فقط LLM" },
              { value: "media", label: "فقط رسانه" },
            ]}
            popupVariant="flat"
          />
        </div>

        <div>
          <SelectField
            aria-label="وضعیت مدل"
            value={
              filters.is_active === undefined
                ? "ALL"
                : String(filters.is_active)
            }
            onValueChange={(val) =>
              onFilter(
                "is_active",
                !val || val === "ALL" ? undefined : val === "true",
              )
            }
            options={[
              { value: "ALL", label: "همه وضعیت‌ها" },
              { value: "true", label: "فقط مدل‌های فعال" },
              { value: "false", label: "فقط مدل‌های غیرفعال" },
            ]}
            popupVariant="flat"
          />
        </div>

        <div>
          <SelectField
            aria-label="نوع ورودی"
            value={(filters.input_type as string) || "ALL"}
            onValueChange={(val) =>
              onFilter("input_type", !val || val === "ALL" ? "" : val)
            }
            options={[
              { value: "ALL", label: "همه نوع ورودی‌ها" },
              ...MODEL_TYPE_OPTIONS,
            ]}
            popupVariant="flat"
          />
        </div>

        <div>
          <SelectField
            aria-label="نوع خروجی"
            value={(filters.output_type as string) || "ALL"}
            onValueChange={(val) =>
              onFilter("output_type", !val || val === "ALL" ? "" : val)
            }
            options={[
              { value: "ALL", label: "همه نوع خروجی‌ها" },
              ...MODEL_TYPE_OPTIONS,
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
              if (val) onSort(val);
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
            onClick={onReset}
            className="gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcwIcon className="size-3.5" />
            {t("common.resetFilters", { defaultValue: "حذف فیلترها" })}
          </Button>
        </div>
      )}
    </div>
  );
}
