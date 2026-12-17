import { useState } from "react";
import { SearchIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { GalleryFilter } from "../model/types";
import { GalleryFilterRail } from "./gallery-filter-rail";
import { GalleryLayoutPicker } from "./gallery-layout-picker";
import { GallerySearchField } from "./gallery-search-field";
import { GallerySortSelect } from "./gallery-sort-select";

interface Props {
  activeFilter: GalleryFilter;
  onFilter: (filter: GalleryFilter) => void;
  search: string;
  onSearch: (value: string) => void;
  compact: boolean;
  onCompact: (value: boolean) => void;
  sort: string;
  onSort: (value: string) => void;
  count: number;
}

export function GalleryToolbar(props: Props) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [searchOpen, setSearchOpen] = useState(false);
  const showSearch = searchOpen || props.search.length > 0;

  return (
    <section
      className="glass-blur sticky top-10 z-20 mt-4 mb-6 flex flex-col gap-2.5 rounded-3xl border border-glass-edge bg-glass-strong p-2.5 shadow-modal inset-shadow-highlight contrast-more:border-foreground/44 max-md:top-9 max-md:mt-3 max-md:mb-4 max-md:rounded-2xl max-md:p-2 [&_button]:touch-manipulation"
      aria-label={t("pages.gallery.title")}
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <GalleryFilterRail
          active={props.activeFilter}
          onFilter={props.onFilter}
        />
        <div className="ms-auto flex shrink-0 items-center gap-1.5">
          <Button
            type="button"
            variant={showSearch ? "tinted" : "ghost"}
            size="icon-sm"
            shape="pill"
            aria-label={t("pages.gallery.studio.searchPlaceholder")}
            aria-expanded={showSearch}
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <SearchIcon className="size-4" aria-hidden />
          </Button>
          <GallerySortSelect value={props.sort} onChange={props.onSort} />
          <GalleryLayoutPicker
            compact={props.compact}
            onChange={props.onCompact}
          />
        </div>
      </div>

      {showSearch && (
        <GallerySearchField value={props.search} onChange={props.onSearch} />
      )}
    </section>
  );
}
