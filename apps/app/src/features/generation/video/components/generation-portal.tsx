import { ClapperboardIcon } from "@animateicons/react/lucide";

import { EmptyState } from "@perpix/ui/components/empty-state";
import { MediaFrame } from "@perpix/ui/components/media-frame";
import { useAppTranslate } from "@/shared/hooks";

/** Holds the place of a video that is being made, in its own shape. */
export function VideoGenerationPortal({
  aspectRatio,
}: {
  aspectRatio: string;
}) {
  const { t } = useAppTranslate();
  const [width, height] = aspectRatio.split(":").map(Number);
  const ratio = width > 0 && height > 0 ? width / height : 16 / 9;

  return (
    <MediaFrame
      status="loading"
      ratio={ratio}
      data-video-generation-portal
      role="status"
      aria-label={t("pages.generation.video.generationLoading.content")}
      // A tall video keeps to the height of the screen.
      style={{ maxWidth: `max(18rem, min(100%, calc(55dvh * ${ratio})))` }}
      className="min-h-48 animate-portal-enter motion-reduce:animate-none"
    >
      <EmptyState
        icon={<ClapperboardIcon aria-hidden="true" />}
        title={t("pages.generation.video.studio.renderingTitle")}
        description={t("pages.generation.video.studio.renderingHint")}
      />
    </MediaFrame>
  );
}
