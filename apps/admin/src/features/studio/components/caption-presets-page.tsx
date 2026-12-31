import { AREA_HUES } from "@/lib/area-hues";
import { useMemo, useState } from "react";
import {
  CaptionsIcon,
  CheckIcon,
  SquarePenIcon,
  ListOrderedIcon,
  CirclePlusIcon,
  Trash2Icon,
  CircleXIcon,
} from "@animateicons/react/lucide";
import { useCaptionPresets } from "../hooks/use-caption-presets";
import { useCaptionPresetActions } from "../hooks/use-caption-preset-actions";
import { CaptionPresetsOrderDialog } from "./caption-presets-order-dialog";
import { CaptionPresetFormDialog } from "./caption-preset-form-dialog";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { ConfirmDialog } from "@/components/custom/confirm-dialog";
import { useAppTranslate } from "@/hooks";
import { CAPTION_CONFIG_SCHEMA_VERSION } from "@perpix/caption-renderer";
import { editableConfig, type CaptionPreset } from "../model/caption-preset";
import { pinnedEndColumn } from "@/lib/table";

const faNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

export function CaptionPresetsPage() {
  const { t } = useAppTranslate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CaptionPreset | null>(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [deleting, setDeleting] = useState<CaptionPreset | null>(null);

  const { data, isPending, isError, refetch } = useCaptionPresets();
  const { updatePreset, deletePreset, isSaving, isDeleting } =
    useCaptionPresetActions();

  const items = useMemo<CaptionPreset[]>(
    () => Array.from(data?.items ?? []),
    [data],
  );
  const nextSortOrder = useMemo(
    () => items.reduce((last, item) => Math.max(last, item.sort_order), -1) + 1,
    [items],
  );

  const handleToggleActive = async (preset: CaptionPreset) => {
    if (!preset.config) return;
    try {
      await updatePreset({
        presetUuid: preset.uuid,
        body: {
          name: preset.name,
          config: editableConfig(preset.config),
          schema_version: CAPTION_CONFIG_SCHEMA_VERSION,
          sort_order: preset.sort_order,
          is_active: !preset.is_active,
        },
      });
    } catch {
      // toast is handled in the hook
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deletePreset(deleting.uuid);
      setDeleting(null);
    } catch {
      // toast is handled in the hook
    }
  };

  const columns: DataTableColumn<CaptionPreset>[] = [
    {
      id: "sort_order",
      header: t("features.studio.captionPresets.columns.sortOrder", {
        defaultValue: "ترتیب",
      }),
      cell: (item) => (
        <span className="font-mono text-footnote">
          {faNumber(item.sort_order)}
        </span>
      ),
    },
    {
      id: "name",
      header: t("features.studio.captionPresets.columns.name", {
        defaultValue: "نام قالب",
      }),
      cell: (item) => (
        <div className="flex items-center gap-2">
          <span className="text-body font-bold text-foreground">
            {item.name}
          </span>
          {!item.config && (
            <Badge size="sm" variant="default">
              {t("features.studio.captionPresets.unreadable", {
                defaultValue: "قدیمی، فقط قابل حذف",
              })}
            </Badge>
          )}
        </div>
      ),
    },
    {
      id: "schema_version",
      header: t("features.studio.captionPresets.columns.schemaVersion", {
        defaultValue: "نسخهٔ تنظیمات",
      }),
      cell: (item) => (
        <span className="font-mono text-footnote">v{item.schema_version}</span>
      ),
    },
    {
      id: "status",
      header: t("features.studio.captionPresets.columns.status", {
        defaultValue: "وضعیت",
      }),
      cell: (item) =>
        item.is_active ? (
          <Badge size="sm" variant="success">
            {t("features.studio.captionPresets.visible", {
              defaultValue: "نمایش داده می‌شود",
            })}
          </Badge>
        ) : (
          <Badge size="sm" variant="default">
            {t("features.studio.captionPresets.hidden", {
              defaultValue: "مخفی",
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
          {item.config && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditing(item);
                  setIsDialogOpen(true);
                }}
              >
                <SquarePenIcon className="size-4" />
                {t("common.edit", { defaultValue: "ویرایش" })}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={isSaving}
                onClick={() => void handleToggleActive(item)}
                className="text-muted-foreground hover:text-foreground"
              >
                {item.is_active ? (
                  <>
                    <CircleXIcon className="size-4 text-destructive" />
                    مخفی کردن
                  </>
                ) : (
                  <>
                    <CheckIcon className="size-4 text-success" />
                    نمایش
                  </>
                )}
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleting(item)}
            aria-label="حذف قالب"
            className="text-destructive"
          >
            <Trash2Icon className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        title={t("features.studio.captionPresets.title", {
          defaultValue: "قالب‌های کپشن استودیو",
        })}
        icon={<CaptionsIcon />}
        hue={AREA_HUES.studio}
        description={t("features.studio.captionPresets.description", {
          defaultValue:
            "قالب‌هایی که به همهٔ کاربران استودیو پیشنهاد می‌شوند. کاربر از آن‌ها کپی می‌گیرد و تغییر یا حذف قالب ادمین روی کپی‌های او اثری ندارد.",
        })}
        actions={
          <>
            <Button
              variant="outline"
              disabled={items.length < 2}
              onClick={() => setIsOrdering(true)}
              className="shadow-xs"
            >
              <ListOrderedIcon className="size-4" />
              ترتیب نمایش
            </Button>
            <Button
              variant="tinted"
              onClick={() => {
                setEditing(null);
                setIsDialogOpen(true);
              }}
              className="shadow-xs"
            >
              <CirclePlusIcon className="size-4" />
              {t("features.studio.captionPresets.createNew", {
                defaultValue: "افزودن قالب جدید",
              })}
            </Button>
          </>
        }
      />

      <DataTable
        columns={columns}
        data={items}
        isLoading={isPending}
        isError={isError}
        errorMessage={t("features.studio.captionPresets.loadError", {
          defaultValue: "بارگذاری قالب‌های کپشن با خطا مواجه شد.",
        })}
        emptyMessage={t("features.studio.captionPresets.empty", {
          defaultValue: "هنوز قالبی ساخته نشده است.",
        })}
        onRetry={() => void refetch()}
        keyExtractor={(item) => item.uuid}
      />

      <CaptionPresetFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialPreset={editing}
        nextSortOrder={nextSortOrder}
      />

      <CaptionPresetsOrderDialog
        open={isOrdering}
        onOpenChange={setIsOrdering}
        presets={items}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
        title={t("features.studio.captionPresets.deleteTitle", {
          defaultValue: "حذف قالب کپشن",
        })}
        description={t("features.studio.captionPresets.deleteDescription", {
          defaultValue:
            "قالب برای همه حذف می‌شود، ولی کپی‌هایی که کاربران ذخیره کرده‌اند می‌مانند.",
        })}
        confirmText={t("common.delete", { defaultValue: "حذف" })}
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
