import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { useAppTranslate } from "@/shared/hooks";

export function RegenerateImageDialog({
  disabled,
  onConfirm,
  onOpenChange,
  open,
}: {
  disabled?: boolean;
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}) {
  const { t } = useAppTranslate();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={t("common.close")} size="default">
        <DialogTitle>
          {t("pages.generation.image.chat.regenerateConfirmTitle")}
        </DialogTitle>
        <DialogDescription>
          {t("pages.generation.image.chat.regenerateConfirmDescription")}
        </DialogDescription>
        <div className="mt-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant="brand"
            type="button"
            disabled={disabled}
            onClick={onConfirm}
          >
            {t("pages.generation.image.chat.regenerateConfirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
