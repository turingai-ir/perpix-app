import { useId } from "react";

import { Switch } from "@perpix/ui/components/switch";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { CanvasSize } from "../../base";
import type { VideoObject } from "../video-model";

/** A closer framing hides a jump only when the video fills the paper; elsewhere it would grow past its box. */
const fills = (video: VideoObject, canvas: CanvasSize) =>
  video.rotation === 0 &&
  video.width >= canvas.width - 1 &&
  video.height >= canvas.height - 1;

export function PunchSwitch({
  videos,
  canvas,
  onSkip,
}: {
  videos: readonly VideoObject[];
  canvas: CanvasSize;
  onSkip: (video: VideoObject, key?: string) => void;
}) {
  const { t } = useAppTranslate();
  const id = useId();
  const usable = videos.filter(
    (video) => video.punch || (video.skips?.length && fills(video, canvas)),
  );
  if (usable.length === 0) return null;
  const on = usable.every((video) => video.punch);
  const change = (punch: boolean) => {
    const key = `punch-${crypto.randomUUID()}`;
    usable.forEach((video) =>
      onSkip({ ...video, punch: punch || undefined }, key),
    );
  };
  return (
    <label
      htmlFor={id}
      className="flex min-h-touch cursor-pointer items-center justify-between gap-3"
    >
      <span>
        <Typography
          render={<span />}
          variant="body"
          weight="medium"
          className="block"
        >
          {t("features.studio.textEdit.punch")}
        </Typography>
        <Typography render={<span />} variant="footnote" className="block">
          {t("features.studio.textEdit.punchHint")}
        </Typography>
      </span>
      <Switch id={id} checked={on} onCheckedChange={change} />
    </label>
  );
}
