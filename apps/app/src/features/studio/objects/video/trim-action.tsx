import { useState } from "react";
import { WandSparklesIcon } from "@animateicons/react/lucide";
import type { CaptionWord } from "@perpix/caption-renderer";

import { useAppTranslate } from "@/shared/hooks";
import { DockAction } from "../../components/dock-action";
import { canDenoise } from "../../services/denoise-media";
import { PausesPanel } from "./pauses-panel";
import type { TextEditView } from "./text-edit/text-edit-panel";
import type { VideoObject } from "./video-model";

interface TrimActionProps {
  designId: string;
  video: VideoObject;
  captionWords?: readonly CaptionWord[];
  className?: string;
  onSkip: (video: VideoObject, key?: string) => void;
  onOpenText: (view: TextEditView) => void;
}

/**
 * Leaving out of a video what it does not need, on the main dock. It opens on the unified smart trim panel
 * (free pause trimming + optional safe filler cleanup when captions exist), with deeper review steps below.
 */
export function TrimAction({
  designId,
  video,
  captionWords,
  className,
  onSkip,
  onOpenText,
}: TrimActionProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  if (!video.hasAudio) return null;
  // The pauses are heard with the noise remover's engine; without it only the words are left to cut by.
  const hearsPauses = canDenoise();

  return (
    <>
      <DockAction
        className={className}
        icon={<WandSparklesIcon aria-hidden />}
        label={t("features.studio.trim.dock")}
        tooltip={t("features.studio.dock.hints.trimAi")}
        aria-pressed={Boolean(video.skips?.length)}
        onClick={() => (hearsPauses ? setOpen(true) : onOpenText("offers"))}
      />
      {hearsPauses ? (
        <PausesPanel
          designId={designId}
          video={video}
          captionWords={captionWords}
          open={open}
          onOpenChange={setOpen}
          onSkip={onSkip}
          onOpenText={(view) => {
            setOpen(false);
            onOpenText(view);
          }}
        />
      ) : null}
    </>
  );
}
