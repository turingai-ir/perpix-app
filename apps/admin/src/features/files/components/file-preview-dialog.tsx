import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { buttonVariants } from "@perpix/ui/components/button";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { useFileDetail } from "../hooks/use-file-detail";
import { useAppTranslate } from "@/hooks";
import { cn } from "@/lib/utils";
import {
  DownloadIcon,
  ExternalLinkIcon,
  EyeIcon,
  ClockIcon,
  FileIcon,
} from "@animateicons/react/lucide";

interface FilePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fileUuid: string;
  fileName?: string;
  contentType?: string;
}

export function FilePreviewDialog({
  open,
  onOpenChange,
  fileUuid,
  fileName,
  contentType = "",
}: FilePreviewDialogProps) {
  const { t } = useAppTranslate();
  const { presignedUrls, isLoading, error } = useFileDetail(
    open ? fileUuid : "",
  );

  const activeContentType = presignedUrls?.content_type || contentType || "";
  const isImage = activeContentType.startsWith("image/");
  const isVideo = activeContentType.startsWith("video/");
  const isAudio = activeContentType.startsWith("audio/");
  const isPdf = activeContentType === "application/pdf";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="full" closeLabel="بستن">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <EyeIcon className="size-5 text-primary" />
            {t("features.files.previewTitle", {
              defaultValue: "پیش‌نمایش فایل",
            })}
          </DialogTitle>
          <DialogDescription className="truncate font-mono text-footnote">
            {fileName || fileUuid}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4 py-8">
            <div className="h-64 w-full rounded-control bg-muted" />
            <div className="h-8 w-1/3 rounded-control bg-muted" />
          </div>
        ) : error ? (
          <div className="rounded-control border border-destructive/20 bg-destructive/10 p-4 text-body text-destructive">
            {error instanceof Error
              ? error.message
              : "خطا در دریافت لینک پیش‌نمایش فایل"}
          </div>
        ) : !presignedUrls ? (
          <div className="py-8 text-center text-body text-muted-foreground">
            لینکی برای پیش‌نمایش فایل دریافت نشد.
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {/* Media Content */}
            <div className="flex min-h-[250px] items-center justify-center rounded-control border bg-muted/30 p-4">
              {isImage ? (
                <img
                  src={presignedUrls.preview_url}
                  alt={fileName || "Preview"}
                  className="max-h-[60dvh] max-w-full rounded-control object-contain shadow-sm"
                />
              ) : isVideo ? (
                <video
                  src={presignedUrls.preview_url}
                  controls
                  className="max-h-[60dvh] max-w-full rounded-control"
                >
                  <track kind="captions" />
                </video>
              ) : isAudio ? (
                <audio
                  src={presignedUrls.preview_url}
                  controls
                  className="w-full max-w-md"
                >
                  <track kind="captions" />
                </audio>
              ) : isPdf ? (
                <iframe
                  src={presignedUrls.preview_url}
                  title="PDF Preview"
                  className="h-[55dvh] w-full rounded-control border"
                />
              ) : (
                <div className="space-y-3 py-6 text-center">
                  <FileIcon className="mx-auto size-14 text-muted-foreground" />
                  <p className="text-body text-muted-foreground">
                    پیش‌نمایش مستقیم برای فرمت ({activeContentType || "عمومی"})
                    در مرورگر امکان‌پذیر نیست.
                  </p>
                </div>
              )}
            </div>

            {/* Actions & Expiry Info */}
            <div className="flex flex-col gap-3 rounded-control border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-footnote text-muted-foreground">
                <ClockIcon className="size-4" />
                <span>
                  اعتبار لینک تا:{" "}
                  <strong className="font-mono text-foreground" dir="ltr">
                    {new Date(presignedUrls.expire_at).toLocaleTimeString(
                      "fa-IR",
                    )}
                  </strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={presignedUrls.preview_url}
                  target="_blank"
                  rel="noreferrer"
                  {...iconAnimationProps()}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "gap-2 text-footnote",
                  )}
                >
                  <ExternalLinkIcon className="size-4" />
                  باز کردن در تب جدید
                </a>

                <a
                  href={presignedUrls.download_url}
                  download={fileName}
                  {...iconAnimationProps()}
                  className={cn(
                    buttonVariants({ variant: "tinted", size: "sm" }),
                    "gap-2 text-footnote",
                  )}
                >
                  <DownloadIcon className="size-4" />
                  دانلود فایل
                </a>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
