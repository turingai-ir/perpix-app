import { useMemo, useState } from "react";
import { ListOrderedIcon } from "@animateicons/react/lucide";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { SelectField } from "@perpix/ui/components/select";
import { SortableOrderList } from "@/components/custom/sortable-order-list";
import { useAppTranslate } from "@/hooks";
import {
  useAiModelsList,
  type AiModelsRowItem,
} from "../../hooks/use-ai-models-list";
import { useAiModelActions } from "../../hooks/use-ai-model-actions";
import type { AiRegistryModelSupportedTypesEnum } from "../../model/types";

const OUTPUT_TYPES: {
  value: AiRegistryModelSupportedTypesEnum;
  label: string;
}[] = [
  { value: "VIDEO", label: "مدل‌های ویدیو" },
  { value: "IMAGE", label: "مدل‌های تصویر" },
  { value: "AUDIO", label: "مدل‌های صدا" },
  { value: "TEXT", label: "مدل‌های متن" },
];

// The admin list caps a page at 100, far above the models of one type.
const MAX_MODELS = 100;

interface AiModelsOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

/**
 * The order users see models in, one output type at a time. Moving a model
 * only swaps it among models of that type; every other model keeps its place.
 */
export function AiModelsOrderDialog({
  open,
  onOpenChange,
  onSaved,
}: AiModelsOrderDialogProps) {
  const [outputType, setOutputType] =
    useState<AiRegistryModelSupportedTypesEnum>("VIDEO");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ListOrderedIcon className="size-5 text-primary" />
            ترتیب نمایش مدل‌ها
          </DialogTitle>
          <DialogDescription>
            کاربر مدل‌ها را به همین ترتیب از بالا به پایین می‌بیند. جابه‌جایی در یک
            نوع، جای مدل‌های نوع‌های دیگر را تغییر نمی‌دهد.
          </DialogDescription>
        </DialogHeader>

        <SelectField
          aria-label="نوع خروجی"
          value={outputType}
          onValueChange={(val) => {
            if (val) setOutputType(val as AiRegistryModelSupportedTypesEnum);
          }}
          options={OUTPUT_TYPES}
          popupVariant="flat"
        />

        {open && (
          <OrderList
            key={outputType}
            outputType={outputType}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function OrderList({
  outputType,
  onClose,
  onSaved,
}: {
  outputType: AiRegistryModelSupportedTypesEnum;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const { t } = useAppTranslate();
  const { models, isLoading, error, refetch } = useAiModelsList({
    page: 1,
    limit: MAX_MODELS,
    outputType,
  });
  const { reorderModels, isReorderingModels } = useAiModelActions();

  const ordered = useMemo(
    () =>
      [...models].sort(
        (a, b) =>
          a.display_order - b.display_order ||
          b.created_at.localeCompare(a.created_at),
      ),
    [models],
  );
  // The admin's arrangement; null until the first move, so fresh data shows as is.
  const [moved, setMoved] = useState<AiModelsRowItem[] | null>(null);
  const rows = moved ?? ordered;

  const save = async () => {
    if (!moved) return;
    try {
      await reorderModels(moved.map((model) => model.uuid));
      // Reopening must show the saved order, not the cached one.
      await refetch();
      onSaved?.();
      onClose();
    } catch {
      // toast handled in hook
    }
  };

  if (isLoading || error) {
    return (
      <p className="py-6 text-center text-body text-muted-foreground">
        {error
          ? "بارگذاری مدل‌ها ناموفق بود."
          : t("common.loading", { defaultValue: "در حال بارگذاری..." })}
      </p>
    );
  }

  return (
    <>
      <SortableOrderList
        items={rows}
        keyExtractor={(model) => model.uuid}
        disabled={isReorderingModels}
        emptyMessage="مدلی از این نوع وجود ندارد."
        onChange={(next) => setMoved(next)}
        renderItem={(model) => (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="truncate text-body font-semibold text-foreground">
                {model.display_name || model.name}
              </div>
              <code className="font-mono text-caption text-muted-foreground">
                {model.name}
              </code>
            </div>
            {!model.is_active && (
              <Badge size="sm" variant="default">
                غیرفعال
              </Badge>
            )}
          </div>
        )}
      />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("common.cancel", { defaultValue: "انصراف" })}
        </Button>
        <Button
          variant="tinted"
          type="button"
          disabled={!moved || isReorderingModels}
          onClick={() => void save()}
        >
          {isReorderingModels
            ? t("common.submitting", { defaultValue: "در حال ذخیره..." })
            : t("common.save", { defaultValue: "ذخیره" })}
        </Button>
      </DialogFooter>
    </>
  );
}
