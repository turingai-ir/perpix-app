import { useState } from "react";
import { ScissorsIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { DockAction } from "../../components/dock-action";
import { canDenoise } from "../../services/denoise-media";
import { PausesPanel } from "./pauses-panel";
import type { TextEditView } from "./text-edit/text-edit-panel";
import type { VideoObject } from "./video-model";

interface TrimActionProps {
  designId: string;
  video: VideoObject;
  onSkip: (video: VideoObject) => void;
  onOpenText: (view: TextEditView) => void;
}

/**
 * Leaving out of a video what it does not need, on the main dock. It opens on the pauses, which take one press and
 * no caption quota; hesitations and whole sentences, which need the words, are one step further in.
 */
export function TrimAction({
  designId,
  video,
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
        icon={<ScissorsIcon aria-hidden />}
        label={t("features.studio.trim.dock")}
        aria-pressed={Boolean(video.skips?.length)}
        onClick={() => (hearsPauses ? setOpen(true) : onOpenText("offers"))}
      />
      {hearsPauses ? (
        <PausesPanel
          designId={designId}
          video={video}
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
