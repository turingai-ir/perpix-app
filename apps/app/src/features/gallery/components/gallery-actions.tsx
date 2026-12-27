import { useState } from "react";
import { DownloadIcon, Trash2Icon } from "@animateicons/react/lucide";
import { toast } from "@perpix/ui/components/toast";
import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
import { useDeleteUserFile } from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { downloadFile } from "@/shared/utils";
import type { GalleryFile } from "../model/types";

export function GalleryActions({
  file,
  downloadUrl,
}: {
  file: GalleryFile;
  downloadUrl?: string;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [open, setOpen] = useState(false);
  const { deleteFileState } = useDeleteUserFile();
  async function remove() {
    try {
      await deleteFileState.mutateAsync(file.uuid);
      setOpen(false);
      toast.success(t("pages.gallery.delete.success"));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("pages.gallery.delete.error"),
      );
    }
  }
  return (
    <div className="flex flex-none gap-1">
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("common.download")}
        disabled={!downloadUrl}
        onClick={() => downloadUrl && downloadFile(downloadUrl)}
      >
        <DownloadIcon />
      </Button>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!deleteFileState.isPending) setOpen(value);
        }}
      >
        <DialogTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="hover-capable:hover:text-destructive"
              aria-label={t("pages.gallery.actions.delete")}
            />
          }
        >
          <Trash2Icon />
        </DialogTrigger>
        <DialogContent size="default">
          <DialogTitle>{t("pages.gallery.delete.title")}</DialogTitle>
          <DialogDescription>
            {t("pages.gallery.delete.description", {
              fileName: file.file_name || t("common.emptyTitle"),
            })}
          </DialogDescription>
          <DialogFooter>
            <DialogClose
              render={
                <Button
                  variant="outline"
                  disabled={deleteFileState.isPending}
                />
              }
            >
              {t("common.cancel")}
            </DialogClose>
            <Button
              variant="destructive"
              disabled={deleteFileState.isPending}
              onClick={remove}
            >
              {t("pages.gallery.actions.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
