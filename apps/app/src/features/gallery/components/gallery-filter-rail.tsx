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
      className="grid w-[min(100%,22rem)] max-w-full min-w-0 grid-cols-4 gap-1 rounded-2xl border border-foreground/7 bg-muted/40 p-1 max-md:w-full"
      role="group"
      aria-label={t("pages.gallery.title")}
    >
      {getGalleryFilters(t).map((filter) => (
        <Button
          key={filter.key}
          variant={active === filter.key ? "tinted" : "ghost"}
          className="min-h-11 w-full min-w-0 rounded-xl px-2 transition-[color,background-color,transform] duration-140 ease-out-quint active:scale-[0.97] aria-pressed:border-primary/18 aria-pressed:bg-[color-mix(in_srgb,var(--primary)_15%,var(--card))] aria-pressed:inset-shadow-highlight motion-reduce:duration-[0.01ms]"
          aria-pressed={active === filter.key}
          onClick={() => onFilter(filter.key)}
        >
          {filter.label}
        </Button>
      ))}
    </div>
  );
}
