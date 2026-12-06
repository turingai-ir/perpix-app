import { Button } from "@perpix/ui/components/button";
import { Progress } from "@perpix/ui/components/progress";
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@perpix/ui/components/radio-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatSize } from "../model/design-sizes";
import { planExport } from "../model/export-plan";
import {
  EXPORT_QUALITIES,
  estimatedExportBytes,
  QUALITY_MAX_SIDE,
  isExportQuality,
  type ExportQuality,
} from "../model/export-quality";
import { ResponsivePanel } from "./responsive-panel";

const MEGABYTE = 1024 * 1024;

/** "۱٫۳" or "۱۲": a tenth is shown below 10, where it still matters. */
const megabytes = (bytes: number): string => {
  const size = bytes / MEGABYTE;
  return size.toLocaleString("fa-IR", {
    maximumFractionDigits: size < 10 ? 1 : 0,
  });
};

interface ExportPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  width: number;
  height: number;
  /** How long the design runs, in seconds: what the sizes are worked out for. */
  duration: number;
  /** Whether the video will carry sound. */
  hasSound: boolean;
  /** 0 to 100 while a video is being made, `null` when none is. */
  percent: number | null;
  quality: ExportQuality;
  onQualityChange: (quality: ExportQuality) => void;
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
  hasSound,
  percent,
  quality,
  onQualityChange,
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
        ) : (
          <RadioGroup
            value={quality}
            onValueChange={(value) => {
              if (isExportQuality(value)) onQualityChange(value);
            }}
            aria-label={t("features.studioV2.export.quality")}
          >
            {EXPORT_QUALITIES.map((option) => {
              const size = planExport(
                { width, height, duration },
                undefined,
                QUALITY_MAX_SIDE[option],
              );
              return (
                <RadioGroupCard key={option}>
                  <RadioGroupItem value={option} />
                  <span className="flex flex-1 items-center justify-between gap-2 whitespace-nowrap">
                    {t(`features.studioV2.export.qualities.${option}`)}
                    <Typography
                      render={<span />}
                      variant="footnote"
                      tone="muted"
                      numeric
                    >
                      {formatSize(size.width, size.height)} ·{" "}
                      {t("features.studioV2.export.about", {
                        size: megabytes(
                          estimatedExportBytes(
                            option,
                            size,
                            duration,
                            hasSound,
                          ),
                        ),
                      })}
                    </Typography>
                  </span>
                </RadioGroupCard>
              );
            })}
          </RadioGroup>
        )}
      </div>
    </ResponsivePanel>
  );
}
