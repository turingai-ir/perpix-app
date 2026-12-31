import { useState } from "react";
import { AudioWaveformIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { DockAction } from "../../components/dock-action";
import { useVideoDenoise } from "../../hooks/use-video-denoise";
import { DenoisePanel } from "./denoise-panel";
import type { VideoObject } from "./video-model";

interface DenoiseActionProps {
  designId: string;
  video: VideoObject;
  className?: string;
  onChange: (patch: { denoise: boolean }) => void;
}

/**
 * The AI noise remover on the main dock: a button marked "AI" that opens its panel, and shows on the dock how it
 * stands (working with its percent, or on).
 */
export function DenoiseAction({
  designId,
  video,
  className,
  onChange,
}: DenoiseActionProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const denoise = useVideoDenoise(designId, video, onChange);
  if (!denoise.available) return null;
  const { state, percent } = denoise;

  return (
    <>
      <DockAction
        className={className}
        icon={<AudioWaveformIcon aria-hidden />}
        label={
          state === "working"
            ? t("features.studio.denoise.dockWorking", {
                percent: (percent ?? 0).toLocaleString("fa-IR"),
              })
            : t("features.studio.denoise.dock")
        }
        aria-label={t("features.studio.denoise.title")}
        tooltip={t("features.studio.dock.hints.denoise")}
        active={state !== "off"}
        aria-pressed={state === "on"}
        aria-busy={state === "working"}
        onClick={() => setOpen(true)}
      />
      <DenoisePanel
        open={open}
        onOpenChange={setOpen}
        state={state}
        percent={percent}
        hasClean={denoise.hasClean}
        enabled={denoise.enabled}
        onToggleEnabled={denoise.setEnabled}
        onStart={denoise.start}
        onCancel={denoise.cancel}
        onRemove={denoise.remove}
      />
    </>
  );
}
