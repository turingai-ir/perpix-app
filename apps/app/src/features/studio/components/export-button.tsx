import { DownloadIcon, XIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import {
  useExportPercent,
  type ExportProgress,
} from "../hooks/use-export-progress";

interface ExportButtonProps {
  /** Nothing on the design yet: adding a video is the primary action, not this. */
  isEmpty: boolean;
  progress: ExportProgress;
  /** Opens the panel where the video is made. */
  onOpen: () => void;
  onCancel: () => void;
}

/** The way to a video of the design; while one is made, its progress and the way to stop it. */
export function ExportButton({
  isEmpty,
  progress,
  onOpen,
  onCancel,
}: ExportButtonProps) {
  const { t } = useAppTranslate();
  const percent = useExportPercent(progress);

  if (percent === null) {
    return (
      <Button
        size="sm"
        variant={isEmpty ? "glass" : "tinted"}
        shape="pill"
        className="shrink-0 gap-1.5 px-3.5 max-[22rem]:px-3 max-[22rem]:[&_svg]:hidden"
        onClick={onOpen}
      >
        <DownloadIcon aria-hidden />
        {t("features.studio.export.short")}
      </Button>
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Typography
        render={<output />}
        variant="caption"
        tone="muted"
        numeric
        aria-label={t("features.studio.export.progress", {
          percent: formatCount(percent),
        })}
      >
        {formatCount(percent)}٪
      </Typography>
      <Button
        size="icon-sm"
        variant="ghost"
        shape="pill"
        aria-label={t("features.studio.export.cancel")}
        onClick={onCancel}
      >
        <XIcon aria-hidden />
      </Button>
    </div>
  );
}
