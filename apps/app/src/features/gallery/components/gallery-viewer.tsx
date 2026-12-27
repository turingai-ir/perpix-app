import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Dialog, DialogContent } from "@perpix/ui/components/dialog";
import { useFilePreview } from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { getGalleryMediaType } from "../model/gallery";
import type { GalleryFile } from "../model/types";
import { useViewerSwipe } from "../hooks/use-viewer-swipe";
import { GalleryViewerFooter } from "./gallery-viewer-footer";
import { GalleryViewerHeader } from "./gallery-viewer-header";
import { GalleryViewerMedia } from "./gallery-viewer-media";

interface Props {
  files: GalleryFile[];
  selected: string;
  onSelect: (uuid: string) => void;
  onClose: () => void;
  trigger: HTMLButtonElement | null;
}

const viewerClass =
  "fixed inset-0 isolate flex h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-group overflow-hidden rounded-none border-0 bg-night ps-[max(0.75rem,env(safe-area-inset-left))] pe-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-night-foreground sm:max-w-none md:gap-block rtl:translate-x-0 [&_a]:touch-manipulation [&_button]:touch-manipulation";

export function GalleryViewer({
  files,
  selected,
  onSelect,
  onClose,
  trigger,
}: Props) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [zoomed, setZoomed] = useState(false);
  const { getFilePreviewState } = useFilePreview(selected);
  const index = files.findIndex((file) => file.uuid === selected);
  const file = files[index];

  function move(delta: number) {
    const next = files[index + delta];
    if (!next) return;
    setZoomed(false);
    onSelect(next.uuid);
  }

  const swipe = useViewerSwipe({
    disabled: zoomed,
    hasTarget: (delta) => Boolean(files[index + delta]),
    onMove: move,
  });

  // Dark in every theme, so the phone's clock and icons must be light over it.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.systemBars = "dark";
    return () => {
      delete root.dataset.systemBars;
    };
  }, []);

  if (!file) return null;
  const name = file.file_name || t("common.emptyTitle");
  const mediaType = getGalleryMediaType(file.content_type);
  const urls = getFilePreviewState.data;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        size="screen"
        variant="bare"
        className={viewerClass}
        finalFocus={() => trigger ?? false}
        onKeyDown={(event) => {
          if (
            zoomed ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            (event.target instanceof HTMLElement &&
              event.target.closest("video,audio,input,select,textarea"))
          )
            return;
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
          if (event.key === "ArrowRight") {
            event.preventDefault();
            move(rtl ? -1 : 1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            move(rtl ? 1 : -1);
          }
        }}
      >
        <GalleryViewerHeader
          name={name}
          mediaType={mediaType}
          onClose={onClose}
        />
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-panel border border-night-foreground/8 bg-night-foreground/2 max-md:rounded-card">
          <motion.div
            data-gallery-viewer-media
            data-dragging={swipe.isDragging}
            className="flex size-full cursor-grab items-center justify-center p-2 md:p-inset opacity-100 transition-opacity duration-120 data-[dragging=true]:cursor-grabbing data-[dragging=true]:opacity-85"
            {...swipe.handlers}
            style={{
              touchAction: zoomed ? "auto" : "pan-y",
              transform: swipe.transform,
            }}
          >
            <GalleryViewerMedia
              key={`${selected}-${urls?.preview_url}`}
              url={urls?.preview_url}
              name={name}
              mediaType={mediaType}
              zoomed={zoomed}
            />
          </motion.div>
        </div>
        <GalleryViewerFooter
          fileId={selected}
          index={index}
          total={files.length}
          mediaType={mediaType}
          zoomed={zoomed}
          previewUrl={urls?.preview_url}
          downloadUrl={urls?.download_url}
          onMove={move}
          onToggleZoom={() => setZoomed(!zoomed)}
        />
        <p className="hidden text-center text-caption text-night-foreground/60 md:block">
          {t("pages.gallery.studio.viewerHint")}
        </p>
      </DialogContent>
    </Dialog>
  );
}
