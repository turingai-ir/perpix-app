import { useState } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ListOrderedIcon,
} from "@animateicons/react/lucide";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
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

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
    setChanged(true);
  };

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
      <ol className="space-y-2">
        {rows.map((preset, index) => (
          <li
            key={preset.uuid}
            className="flex items-center gap-3 rounded-lg border bg-card p-2.5"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
              {(index + 1).toLocaleString("fa-IR")}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">
              {preset.name}
            </span>
            {!preset.is_active && <Badge variant="muted">مخفی</Badge>}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="انتقال به بالا"
              disabled={index === 0 || isReordering}
              onClick={() => move(index, -1)}
            >
              <ArrowUpIcon className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="انتقال به پایین"
              disabled={index === rows.length - 1 || isReordering}
              onClick={() => move(index, 1)}
            >
              <ArrowDownIcon className="size-4" />
            </Button>
          </li>
        ))}
      </ol>
      <DialogFooter className="gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          {t("common.cancel", { defaultValue: "انصراف" })}
        </Button>
        <Button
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
