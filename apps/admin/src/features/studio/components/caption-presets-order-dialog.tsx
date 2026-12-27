import { useState } from "react";
import { ListOrderedIcon } from "@animateicons/react/lucide";
import { SortableOrderList } from "@/components/custom/sortable-order-list";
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
import { useAppTranslate } from "@/hooks";
import { useCaptionPresetActions } from "../hooks/use-caption-preset-actions";
import type { CaptionPreset } from "../model/caption-preset";

interface CaptionPresetsOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  presets: readonly CaptionPreset[];
}

/** The order users see the presets in; one save renumbers them all. */
export function CaptionPresetsOrderDialog({
  open,
  onOpenChange,
  presets,
}: CaptionPresetsOrderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ListOrderedIcon className="size-5 text-primary" />
            ترتیب نمایش قالب‌ها
          </DialogTitle>
          <DialogDescription>
            کاربر قالب‌ها را به همین ترتیب از بالا به پایین می‌بیند.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <OrderList presets={presets} onClose={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function OrderList({
  presets,
  onClose,
}: {
  presets: readonly CaptionPreset[];
  onClose: () => void;
}) {
  const { t } = useAppTranslate();
  const { reorderPresets, isReordering } = useCaptionPresetActions();
  const [rows, setRows] = useState<readonly CaptionPreset[]>(presets);
  const [changed, setChanged] = useState(false);

  const save = async () => {
    try {
      await reorderPresets(rows.map((preset) => preset.uuid));
      onClose();
    } catch {
      // toast is handled in the hook
    }
  };

  return (
    <>
      <SortableOrderList
        items={rows}
        keyExtractor={(preset) => preset.uuid}
        disabled={isReordering}
        onChange={(next) => {
          setRows(next);
          setChanged(true);
        }}
        renderItem={(preset) => (
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 flex-1 truncate text-body font-semibold text-foreground">
              {preset.name}
            </span>
            {!preset.is_active && (
              <Badge size="sm" variant="default">
                مخفی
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
          disabled={!changed || isReordering}
          onClick={() => void save()}
        >
          {isReordering
            ? t("common.submitting", { defaultValue: "در حال ذخیره..." })
            : t("common.save", { defaultValue: "ذخیره" })}
        </Button>
      </DialogFooter>
    </>
  );
}
