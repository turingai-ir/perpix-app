import { useEffect } from "react";

import { Button } from "@perpix/ui/components/button";
import { ButtonGroup } from "@perpix/ui/components/button-group";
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
import {
  EXPORT_FPS_CHOICES,
  isSlow,
  qualityIssue,
  type EncodingSpeeds,
  type ExportFps,
} from "../model/export-capability";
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
  /** What this device can encode and how much room it has; `null` while that is measured. */
  capabilities: { speeds: EncodingSpeeds; freeBytes: number } | null;
  fps: ExportFps;
  onFpsChange: (fps: ExportFps) => void;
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
  capabilities,
  fps,
  onFpsChange,
  quality,
  onQualityChange,
  onStart,
  onCancel,
}: ExportPanelProps) {
  const { t } = useAppTranslate();
  const making = percent !== null;
  const issueOf = (option: ExportQuality) => {
    if (!capabilities) return undefined;
    const size = planExport(
      { width, height, duration },
      undefined,
      QUALITY_MAX_SIDE[option],
    );
    return qualityIssue(
      capabilities.speeds[option],
      estimatedExportBytes(option, size, duration, hasSound),
      capabilities.freeBytes,
    );
  };
  // The quality chosen before the device was measured may be one it cannot make: the sharpest it can is picked.
  const chosenIssue = issueOf(quality);
  useEffect(() => {
    if (!chosenIssue) return;
    const usable = EXPORT_QUALITIES.find((option) => !issueOf(option));
    if (usable) onQualityChange(usable);
    // Only when the measure arrives or the choice changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosenIssue, capabilities]);
  const slow = isSlow(capabilities?.speeds[quality], fps);
  const noQuality = capabilities
    ? EXPORT_QUALITIES.every((option) => issueOf(option))
    : false;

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
          <Button onClick={onStart} disabled={noQuality}>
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
              const issue = issueOf(option);
              const detail = issue
                ? t(`features.studioV2.export.issue.${issue}`)
                : `${formatSize(size.width, size.height)} · ${t(
                    "features.studioV2.export.about",
                    {
                      size: megabytes(
                        estimatedExportBytes(option, size, duration, hasSound),
                      ),
                    },
                  )}`;
              return (
                <RadioGroupCard
                  key={option}
                  data-disabled={issue ? "" : undefined}
                >
                  <RadioGroupItem value={option} disabled={!!issue} />
                  <span className="flex flex-1 items-center justify-between gap-2 whitespace-nowrap">
                    {t(`features.studioV2.export.qualities.${option}`)}
                    <Typography
                      render={<span />}
                      variant="footnote"
                      tone="muted"
                      numeric
                    >
                      {detail}
                    </Typography>
                  </span>
                </RadioGroupCard>
              );
            })}
          </RadioGroup>
        )}
        {making ? null : (
          <div className="flex flex-col gap-1.5">
            <Typography variant="footnote" tone="muted">
              {t("features.studioV2.export.fps")}
            </Typography>
            <ButtonGroup
              variant="outline"
              aria-label={t("features.studioV2.export.fps")}
            >
              {EXPORT_FPS_CHOICES.map((choice) => (
                <Button
                  key={choice}
                  variant={fps === choice ? "tinted" : "plain"}
                  aria-pressed={fps === choice}
                  className="flex-1"
                  onClick={() => onFpsChange(choice)}
                >
                  {choice.toLocaleString("fa-IR")}
                </Button>
              ))}
            </ButtonGroup>
            {slow ? (
              <Typography variant="footnote" tone="muted">
                {t("features.studioV2.export.slow")}
              </Typography>
            ) : null}
          </div>
        )}
      </div>
    </ResponsivePanel>
  );
}
