import { SearchIcon, XIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

export function GallerySearchField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <div className="relative flex min-w-0 flex-1 items-center rounded-full border border-foreground/15 bg-card/80 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20 max-md:col-span-full">
      <SearchIcon
        className="pointer-events-none absolute start-3 size-4 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        aria-label={t("pages.gallery.studio.search")}
        aria-describedby="gallery-search-hint"
        placeholder={t("pages.gallery.studio.search")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-touch w-full min-w-0 rounded-[inherit] bg-transparent ps-10 pe-12 text-base outline-none focus-visible:underline [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <Button
          variant="ghost"
          className="absolute end-0.5 size-touch"
          aria-label={t("pages.gallery.studio.clear")}
          onClick={() => onChange("")}
        >
          <XIcon aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
