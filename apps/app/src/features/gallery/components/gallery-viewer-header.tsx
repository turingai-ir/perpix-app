import { XIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { DialogDescription, DialogTitle } from "@perpix/ui/components/dialog";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { GalleryMediaType } from "../model/types";
import { GalleryViewerBar } from "./gallery-viewer-bar";

export function GalleryViewerHeader({
  name,
  mediaType,
  onClose,
}: {
  name: string;
  mediaType: GalleryMediaType;
  onClose: () => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <GalleryViewerBar
      as="header"
      className="min-h-16 justify-between gap-4 p-2 ps-inset"
    >
      <div className="min-w-0">
        <DialogTitle
          dir="auto"
          className="max-w-[min(64vw,46rem)] overflow-hidden text-headline font-semibold text-ellipsis whitespace-nowrap text-night-foreground"
        >
          {name}
        </DialogTitle>
        <DialogDescription className="text-caption text-night-foreground/70">
          {t(`pages.gallery.mediaTypes.${mediaType}`)}
        </DialogDescription>
      </div>
      <Button
        variant="outline"
        className="size-touch flex-none rounded-full border-night-foreground/12 bg-night-foreground/6 text-night-foreground"
        aria-label={t("pages.gallery.studio.close")}
        onClick={onClose}
      >
        <XIcon />
      </Button>
    </GalleryViewerBar>
  );
}
