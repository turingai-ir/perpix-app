import { useEffect } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Button } from "@perpix/ui/components/button";
import { ButtonGroup } from "@perpix/ui/components/button-group";
import { Card } from "@perpix/ui/components/card";
import { Progress } from "@perpix/ui/components/progress";
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@perpix/ui/components/radio-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import {
  useExportPercent,
  type ExportProgress,
} from "../hooks/use-export-progress";
import type { ExportLimits } from "@/features/pricing";
import type { ExportGate } from "../model/export-gate";
import { useLengthText } from "../hooks/use-length-text";
import { formatSize } from "../model/design-sizes";
import {
  EXPORT_FPS_CHOICES,
  isSlow,
  qualityIssue,
  type EncodingSpeeds,
  type ExportFps,
} from "../model/export-capability";
import { planExport } from "../model/export-plan";
import {
  EXPORT_QUALITIES,
  QUALITY_MAX_SIDE,
  estimatedExportBytes,
  isExportQuality,
  type ExportQuality,
} from "../model/export-quality";
import { ExportPlanNotice } from "./export-plan-notice";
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
  progress: ExportProgress;
  /** What this device can encode and how much room it has; `null` while that is measured. */
  capabilities: { speeds: EncodingSpeeds; freeBytes: number } | null;
  /** Measuring is over, whether it gave an answer or not. */
  capabilitiesSettled: boolean;
  /** Makes the video as soon as the device is measured, with the best quality it can manage. */
  autoStart: boolean;
  gate: ExportGate;
  plan: { limits: ExportLimits | null; paid: ExportLimits | null };
  onUpgrade: () => void;
  fps: ExportFps;
  onFpsChange: (fps: ExportFps) => void;
  quality: ExportQuality;
  onQualityChange: (quality: ExportQuality) => void;
  onStart: () => void;
  /** Stops, and leaves the panel open on the settings. */
  onChangeSettings: () => void;
  onCancel: () => void;
}

/** The export sheet: it starts by itself with the suggested quality; the settings are one tap away. */
export function ExportPanel({
  open,
  onOpenChange,
  width,
  height,
  duration: fullDuration,
  hasSound,
  progress,
  capabilities,
  capabilitiesSettled,
  autoStart,
  gate,
  plan,
  onUpgrade,
  fps,
  onFpsChange,
  quality,
  onQualityChange,
  onStart,
  onChangeSettings,
  onCancel,
}: ExportPanelProps) {
  const { t } = useAppTranslate();
  const percent = useExportPercent(progress);
  const making = percent !== null;
  const lengthText = useLengthText();
  // The size and the room it needs are of what will be made.
  const duration = gate.cutTo ?? fullDuration;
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
  const chosenIssue = issueOf(quality);
  useEffect(() => {
    if (!chosenIssue) return;
    const usable = EXPORT_QUALITIES.find((option) => !issueOf(option));
    if (usable) onQualityChange(usable);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosenIssue, capabilities]);
  const slow = isSlow(capabilities?.speeds[quality], fps);
  const noQuality = capabilities
    ? EXPORT_QUALITIES.every((option) => issueOf(option))
    : false;
  // The effect above first moves off a quality this device cannot make; with none it can, the reason is shown.
  const ready = open && autoStart && capabilitiesSettled && !chosenIssue;
  useEffect(() => {
    if (ready && !making) onStart();
    // Only the moment it becomes ready counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  const measuring = autoStart && !capabilitiesSettled;
  const busy = making || measuring;
  const activeSize = planExport(
    { width, height, duration },
    undefined,
    QUALITY_MAX_SIDE[quality],
  );
  const activeBytes = estimatedExportBytes(
    quality,
    activeSize,
    duration,
    hasSound,
  );

  const progressLabel = t("features.studio.export.progress", {
    percent: formatCount(percent ?? 0),
  });

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={t("features.studio.export.title")}
      description={t("features.studio.export.where")}
      closeLabel={t("features.studio.close")}
      footer={
        busy ? (
          <>
            <Button variant="subtle" onClick={onCancel}>
              {t("features.studio.export.cancel")}
            </Button>
            {making ? (
              <Button variant="plain" onClick={onChangeSettings}>
                {t("features.studio.export.changeSettings")}
              </Button>
            ) : null}
          </>
        ) : (
          <Button
            variant="brand"
            onClick={onStart}
            disabled={noQuality || gate.spent}
          >
            {gate.cutTo === null
              ? t("features.studio.export.begin")
              : t("features.studio.export.plan.beginCut", {
                  length: lengthText(gate.cutTo),
                })}
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-group">
        {busy ? (
          <>
            <Progress value={percent ?? 0} aria-label={progressLabel} />
            <Typography
              render={<output />}
              variant="footnote"
              numeric
              align="center"
            >
              {progressLabel}
            </Typography>
            <Typography variant="footnote" tone="muted" align="center">
              {t("features.studio.export.keepOpen")}
            </Typography>
          </>
        ) : (
          <>
            <ExportPlanNotice
              gate={gate}
              limits={plan.limits}
              paid={plan.paid}
              onUpgrade={onUpgrade}
            />
            <Card
              variant="subtle"
              padding="sm"
              className="flex-row items-center justify-between gap-2"
            >
              <Typography variant="subhead" weight="medium">
                {t("features.studio.export.readySummary", {
                  quality: t(`features.studio.export.qualities.${quality}`),
                  fps: fps.toLocaleString("fa-IR"),
                })}
              </Typography>
              <Typography
                render={<span />}
                variant="footnote"
                tone="muted"
                numeric
              >
                {formatSize(activeSize.width, activeSize.height)} ·{" "}
                {t("features.studio.export.about", {
                  size: megabytes(activeBytes),
                })}
              </Typography>
            </Card>
            {chosenIssue ? (
              <Typography variant="footnote" tone="destructive">
                {t(`features.studio.export.issue.${chosenIssue}`)}
              </Typography>
            ) : null}
            {slow ? (
              <Typography variant="footnote" tone="muted">
                {t("features.studio.export.slow")}
              </Typography>
            ) : null}
            <Accordion variant="plain" defaultValue={["advanced"]}>
              <AccordionItem value="advanced">
                <AccordionTrigger className="px-1 py-2 text-footnote text-muted-foreground">
                  {t("features.studio.export.advancedSettings")}
                </AccordionTrigger>
                <AccordionContent>
                  <div className="flex flex-col gap-group pt-1 pb-2">
                    <RadioGroup
                      value={quality}
                      onValueChange={(value) => {
                        if (isExportQuality(value)) onQualityChange(value);
                      }}
                      aria-label={t("features.studio.export.quality")}
                    >
                      {EXPORT_QUALITIES.map((option) => {
                        const size = planExport(
                          { width, height, duration },
                          undefined,
                          QUALITY_MAX_SIDE[option],
                        );
                        const issue = issueOf(option);
                        const detail = issue
                          ? t(`features.studio.export.issue.${issue}`)
                          : `${formatSize(size.width, size.height)} · ${t(
                              "features.studio.export.about",
                              {
                                size: megabytes(
                                  estimatedExportBytes(
                                    option,
                                    size,
                                    duration,
                                    hasSound,
                                  ),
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
                              {t(`features.studio.export.qualities.${option}`)}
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
                    <div className="flex flex-col gap-2">
                      <Typography variant="footnote" tone="muted">
                        {t("features.studio.export.fps")}
                      </Typography>
                      <ButtonGroup
                        variant="outline"
                        aria-label={t("features.studio.export.fps")}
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
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </>
        )}
      </div>
    </ResponsivePanel>
  );
}
