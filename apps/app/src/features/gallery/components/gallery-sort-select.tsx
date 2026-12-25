import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@perpix/ui/components/select";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const SORT_KEYS = ["original", "name", "size"];

export function GallerySortSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const items = SORT_KEYS.map((key) => ({
    value: key,
    label: t(`pages.gallery.studio.${key}`),
  }));
  return (
    <div className="relative min-w-34 max-md:w-full max-md:min-w-0">
      <Select
        value={value}
        items={items}
        onValueChange={(next) => {
          if (next) onChange(next);
        }}
      >
        <SelectTrigger
          aria-label={t("pages.gallery.studio.sort")}
          className="h-touch w-full justify-between rounded-full px-4 text-subhead data-[size=default]:h-touch max-md:min-w-0 max-md:text-base"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="min-w-(--anchor-width)">
          {items.map((item) => (
            <SelectItem
              key={item.value}
              value={item.value}
              className="min-h-10 ps-3 pe-9 text-subhead max-md:min-h-touch max-md:text-base data-selected:bg-primary/16 data-selected:text-foreground"
            >
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
