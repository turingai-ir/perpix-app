import { Textarea } from "@perpix/ui/components/textarea";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { useFileActions } from "../hooks/use-file-actions";
import { useAppTranslate } from "@/hooks";
import { SquarePenIcon } from "@animateicons/react/lucide";

export interface FileEditItem {
  uuid: string;
  file_name: string;
  meta?: Record<string, unknown> | null;
}

interface FileEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: FileEditItem | null;
  onSuccess?: () => void;
}

function FileEditForm({
  file,
  onClose,
  onSuccess,
}: {
  file: FileEditItem;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const { t } = useAppTranslate();
  const { updateFile, isUpdating } = useFileActions();

  const [fileName, setFileName] = useState(file.file_name);
  const [metaJson, setMetaJson] = useState(
    file.meta && Object.keys(file.meta).length > 0
      ? JSON.stringify(file.meta, null, 2)
      : "{}",
  );
  const [jsonError, setJsonError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) return;

    let parsedMeta: Record<string, unknown> | undefined;
    if (metaJson.trim()) {
      try {
        parsedMeta = JSON.parse(metaJson);
      } catch {
        setJsonError("فرمت متادیتا باید یک شیء JSON معتبر باشد.");
        return;
      }
    }

    try {
      await updateFile(file.uuid, {
        file_name: fileName.trim(),
        meta: parsedMeta,
      });
      onClose();
      onSuccess?.();
    } catch {
      // toast handled in hook
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-2 text-body">
      <div>
        <label
          htmlFor="file-edit-1"
          className="mb-1 block text-footnote font-semibold text-foreground"
        >
          {t("features.files.fileName", { defaultValue: "نام فایل" })} *
        </label>
        <Input
          id="file-edit-1"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          placeholder="image.png"
          required
          dir="ltr"
        />
      </div>

      <div>
        <label
          htmlFor="file-edit-2"
          className="mb-1 block text-footnote font-semibold text-foreground"
        >
          {t("features.files.metaJson", {
            defaultValue: "متادیتای JSON (اختیاری)",
          })}
        </label>
        <Textarea
          id="file-edit-2"
          rows={4}
          value={metaJson}
          onChange={(e) => {
            setMetaJson(e.target.value);
            setJsonError(null);
          }}
          className="font-mono text-footnote"
          dir="ltr"
          placeholder="{}"
        />
        {jsonError && (
          <span className="mt-1 block text-footnote text-destructive">
            {jsonError}
          </span>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("common.cancel", { defaultValue: "انصراف" })}
        </Button>
        <Button
          variant="tinted"
          type="submit"
          disabled={isUpdating || !fileName.trim()}
        >
          {isUpdating
            ? t("common.submitting", { defaultValue: "در حال ثبت..." })
            : t("common.save", { defaultValue: "ذخیره تغییرات" })}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function FileEditDialog({
  open,
  onOpenChange,
  file,
  onSuccess,
}: FileEditDialogProps) {
  const { t } = useAppTranslate();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="default" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <SquarePenIcon className="size-5 text-primary" />
            {t("features.files.editTitle", {
              defaultValue: "ویرایش اطلاعات فایل",
            })}
          </DialogTitle>
          <DialogDescription>
            نام و متادیتای اختصاصی فایل را ویرایش کنید.
          </DialogDescription>
        </DialogHeader>

        {open && file && (
          <FileEditForm
            key={file.uuid}
            file={file}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
