import { DownloadSimpleIcon, XIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";

interface ExportButtonProps {
  /** 0 to 100 while a video is being made, `null` when none is. */
  percent: number | null;
  /** Opens the panel where the video is made. */
  onOpen: () => void;
  onCancel: () => void;
}

/** The way to a video of the design; while one is made, its progress and the way to stop it. */
export function ExportButton({ percent, onOpen, onCancel }: ExportButtonProps) {
  const { t } = useAppTranslate();

  if (percent === null) {
    return (
      <Button
        size="icon-sm"
        variant="subtle"
        shape="pill"
        aria-label={t("features.studioV2.export.start")}
        onClick={onOpen}
      >
        <DownloadSimpleIcon aria-hidden />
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
        aria-label={t("features.studioV2.export.progress", { percent })}
      >
        {percent}٪
      </Typography>
      <Button
        size="icon-sm"
        variant="subtle"
        shape="pill"
        aria-label={t("features.studioV2.export.cancel")}
        onClick={onCancel}
      >
        <XIcon aria-hidden />
      </Button>
    </div>
  );
}
