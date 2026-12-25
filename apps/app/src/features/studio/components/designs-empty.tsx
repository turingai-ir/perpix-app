import { VideoIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";

/** The list before the first video: what to do, and the one button that does it. */
export function DesignsEmpty({ onCreate }: { onCreate: () => void }) {
  const { t } = useAppTranslate();

  return (
    <div className="mx-auto flex min-h-[55dvh] max-w-md flex-col items-center justify-center gap-section text-center">
      <VideoIcon className="size-12 text-muted-foreground" aria-hidden />
      <Typography variant="title-3" className="text-balance">
        {t("features.studio.list.empty")}
      </Typography>
      <Button variant="tinted" shape="pill" size="lg" onClick={onCreate}>
        {t("features.studio.list.emptyCta")}
      </Button>
    </div>
  );
}
