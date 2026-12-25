import { useState } from "react";
import { ScissorsIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { DockAction } from "../../components/dock-action";
import { pausesOf } from "../../model/pauses";
import { canDenoise } from "../../services/denoise-media";
import { PausesPanel } from "./pauses-panel";
import type { VideoObject } from "./video-model";

interface PausesActionProps {
  designId: string;
  video: VideoObject;
  onSkip: (video: VideoObject) => void;
}

/** Leaving the pauses out of a video, on the main dock: a button that opens its panel and shows whether it is on. */
export function PausesAction({ designId, video, onSkip }: PausesActionProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  // It hears the sound with the noise remover's engine, so it runs where that does.
  if (!video.hasAudio || !canDenoise()) return null;
  const on = pausesOf(video).length > 0;

  return (
    <>
      <DockAction
        icon={<ScissorsIcon aria-hidden />}
        label={t("features.studio.pauses.dock")}
        aria-label={t("features.studio.pauses.title")}
        aria-pressed={on}
        onClick={() => setOpen(true)}
      />
      <PausesPanel
        designId={designId}
        video={video}
        open={open}
        onOpenChange={setOpen}
        onSkip={onSkip}
      />
    </>
  );
}
