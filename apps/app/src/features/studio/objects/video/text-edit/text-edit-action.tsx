import { TextQuoteIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { DockAction } from "../../../components/dock-action";
import type { VideoObject } from "../video-model";

/** Editing a video by its words, on the main dock; shows that something was cut. */
export function TextEditAction({
  video,
  onOpen,
}: {
  video: VideoObject;
  onOpen: () => void;
}) {
  const { t } = useAppTranslate();
  if (!video.hasAudio) return null;
  const on = Boolean(video.cuts?.length);
  return (
    <DockAction
      icon={<TextQuoteIcon aria-hidden />}
      label={t("features.studio.textEdit.dock")}
      aria-pressed={on}
      onClick={onOpen}
    />
  );
}
