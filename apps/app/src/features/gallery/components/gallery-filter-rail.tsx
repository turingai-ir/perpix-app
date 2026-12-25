import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { getGalleryFilters } from "../model/gallery";
import type { GalleryFilter } from "../model/types";

export function GalleryFilterRail({
  active,
  onFilter,
}: {
  active: GalleryFilter;
  onFilter: (filter: GalleryFilter) => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <div
      className="grid w-[min(100%,22rem)] max-w-full min-w-0 grid-cols-4 gap-1 rounded-card glass-flat p-1 max-md:w-full"
      role="group"
      aria-label={t("pages.gallery.title")}
    >
      {getGalleryFilters(t).map((filter) => (
        <Button
          key={filter.key}
          variant={active === filter.key ? "tinted" : "ghost"}
          className="min-h-touch w-full min-w-0 px-2"
          aria-pressed={active === filter.key}
          onClick={() => onFilter(filter.key)}
        >
          {filter.label}
        </Button>
      ))}
    </div>
  );
}
