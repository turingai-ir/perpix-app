import { VideoIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { EmptyState } from "@perpix/ui/components/empty-state";
import { useAppTranslate } from "@/shared/hooks";
import { AREA_HUES } from "@/shared/lib/area-hues";

/** The list before the first video: what to do, and the one button that does it. */
export function DesignsEmpty({ onCreate }: { onCreate: () => void }) {
  const { t } = useAppTranslate();

  return (
    <EmptyState
      className="min-h-[55dvh]"
      icon={<VideoIcon />}
      hue={AREA_HUES.studio}
      title={t("features.studio.list.empty")}
      action={
        <Button variant="tinted" size="lg" onClick={onCreate}>
          {t("features.studio.list.emptyCta")}
        </Button>
      }
    />
  );
}
