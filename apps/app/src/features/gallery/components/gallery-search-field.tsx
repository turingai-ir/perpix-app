import { SearchIcon } from "@animateicons/react/lucide";
import { Input } from "@perpix/ui/components/input";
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
    <Input
      type="search"
      aria-label={t("pages.gallery.studio.search")}
      placeholder={t("pages.gallery.studio.search")}
      value={value}
      startIcon={<SearchIcon className="size-4" aria-hidden="true" />}
      clearable
      clearLabel={t("pages.gallery.studio.clear")}
      onClear={() => onChange("")}
      onChange={(event) => onChange(event.target.value)}
      className="rounded-full"
    />
  );
}
