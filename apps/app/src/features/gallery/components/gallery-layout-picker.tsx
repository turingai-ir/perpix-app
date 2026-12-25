import { Grid2x2Icon, LayoutGridIcon } from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

export function GalleryLayoutPicker({
  compact,
  onChange,
}: {
  compact: boolean;
  onChange: (compact: boolean) => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <div className="flex flex-none gap-1 rounded-2xl border border-foreground/8 bg-muted/42 p-[0.2rem]">
      <Button
        variant={compact ? "ghost" : "tinted"}
        className="size-touch rounded-xl"
        aria-pressed={!compact}
        aria-label={t("pages.gallery.studio.exhibition")}
        onClick={() => onChange(false)}
      >
        <Grid2x2Icon aria-hidden="true" />
      </Button>
      <Button
        variant={compact ? "tinted" : "ghost"}
        className="size-touch rounded-xl"
        aria-pressed={compact}
        aria-label={t("pages.gallery.studio.compact")}
        onClick={() => onChange(true)}
      >
        <LayoutGridIcon aria-hidden="true" />
      </Button>
    </div>
  );
}
