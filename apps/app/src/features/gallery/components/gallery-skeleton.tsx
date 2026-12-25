import { Skeleton } from "@perpix/ui/components/skeleton";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { GalleryGrid } from "./gallery-grid";
import {
  GalleryCardShell,
  cardBodyClass,
  cardFactsClass,
} from "./gallery-card-shell";

export const GallerySkeleton = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={t("features.mediaUploader.loadingFiles")}
    >
      <GalleryGrid hidden>
        {Array.from({ length: 12 }).map((_, index) => (
          <GalleryCardShell
            key={index}
            data-slot="gallery-skeleton-card"
            animated={false}
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none motion-reduce:animate-none" />
            <div className={cardBodyClass}>
              <div className="w-1/2 space-y-2">
                <Skeleton className="h-3 w-full animate-none" />
                <Skeleton className="h-2.5 w-2/3 animate-none" />
              </div>
              <div className="h-touch w-[5.5rem] shrink-0" />
            </div>
            <div className={cardFactsClass}>
              <Skeleton className="h-2.5 w-2/5 animate-none" />
            </div>
          </GalleryCardShell>
        ))}
      </GalleryGrid>
    </div>
  );
};
