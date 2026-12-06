import { Button } from "@perpix/ui/components/button";
import { Progress } from "@perpix/ui/components/progress";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatSize } from "../model/design-sizes";
import { formatTime } from "../model/timeline";
import { ResponsivePanel } from "./responsive-panel";

interface ExportPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  width: number;
  height: number;
  duration: number;
  /** 0 to 100 while a video is being made, `null` when none is. */
  percent: number | null;
  onStart: () => void;
  onCancel: () => void;
}

/** What the video will be, and the way to make it; while it is made, how far it has got and the way to stop it. */
export function ExportPanel({
  open,
  onOpenChange,
  width,
  height,
  duration,
  percent,
  onStart,
  onCancel,
}: ExportPanelProps) {
  const { t } = useAppTranslate();
  const making = percent !== null;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="half"
      title={t("features.studioV2.export.title")}
      description={t("features.studioV2.export.where")}
      closeLabel={t("features.studioV2.close")}
      footer={
        making ? (
          <Button variant="subtle" onClick={onCancel}>
            {t("features.studioV2.export.cancel")}
          </Button>
        ) : (
          <Button onClick={onStart}>
            {t("features.studioV2.export.begin")}
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-group">
        <Typography variant="footnote" tone="muted" numeric>
          {formatSize(width, height)} · {formatTime(duration)}
        </Typography>
        {making ? (
          <>
            <Progress
              value={percent}
              aria-label={t("features.studioV2.export.progress", { percent })}
            />
            <Typography
              render={<output />}
              variant="footnote"
              numeric
              align="center"
            >
              {t("features.studioV2.export.progress", { percent })}
            </Typography>
          </>
        ) : null}
      </div>
    </ResponsivePanel>
  );
}
