import {
  ArrowUpLeftIcon,
  LayoutGridIcon,
  RefreshCwIcon,
} from "@animateicons/react/lucide";
import { Link } from "react-router";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { PageHeader } from "@perpix/ui/components/page-header";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { AREA_HUES } from "@/shared/lib/area-hues";
import { GalleryBrandEntrance } from "./gallery-brand-entrance";

/** What the gallery is, and the way to something new. The brand has room beside it from a tablet up. */
export function GalleryHeader({
  refreshing,
  onRefresh,
}: {
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <Card
      data-gallery-header
      hue={AREA_HUES.gallery}
      padding="none"
      className="flex-row items-center justify-between overflow-hidden p-inset-sm md:p-inset-lg short:p-inset-sm"
    >
      <PageHeader
        className="flex-1 md:flex-col md:items-start md:gap-block short:flex-row short:items-center"
        icon={<LayoutGridIcon />}
        hue={AREA_HUES.gallery}
        title={t("pages.gallery.studio.title")}
        description={
          <span className="max-md:hidden short:hidden">
            {t("pages.gallery.studio.description")}
          </span>
        }
        actions={
          <>
            <Button
              variant="tinted"
              nativeButton={false}
              render={<Link to="/" />}
            >
              {t("pages.gallery.studio.create")}
              <ArrowUpLeftIcon aria-hidden="true" className="ltr:rotate-90" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={t("pages.gallery.actions.refresh")}
              disabled={refreshing}
              onClick={onRefresh}
            >
              <RefreshCwIcon
                aria-hidden="true"
                className={refreshing ? "motion-safe:animate-spin" : ""}
              />
            </Button>
          </>
        }
      />
      <div className="w-48 shrink-0 max-md:hidden lg:w-56 short:hidden [&_[data-brand-entrance]]:max-w-full">
        <GalleryBrandEntrance />
      </div>
    </Card>
  );
}
