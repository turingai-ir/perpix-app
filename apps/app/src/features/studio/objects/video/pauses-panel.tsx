import { useEffect, useMemo } from "react";
import { SparklesIcon, TextQuoteIcon } from "@animateicons/react/lucide";
import type { CaptionWord } from "@perpix/caption-renderer";

import { trackEvent } from "@/shared/lib/analytics";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { List, ListButton } from "@perpix/ui/components/list";
import { Progress } from "@perpix/ui/components/progress";
import { toast } from "@perpix/ui/components/toast";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import { AiNote } from "../../components/ai-note";
import { ResponsivePanel } from "../../components/responsive-panel";
import { usePauses } from "../../hooks/use-pauses";
import { composeSkips, PAUSE_LEVELS } from "../../model/pauses";
import {
  buildSmartTrimSummary,
  LONG_VIDEO_THRESHOLD,
} from "../../model/smart-trim-summary";
import { formatTime } from "../../model/timeline";
import { offersFor, textItems } from "./text-edit/text-items";
import type { TextEditView } from "./text-edit/text-edit-panel";
import type { VideoObject } from "./video-model";

interface PausesPanelProps {
  designId: string;
  video: VideoObject;
  captionWords?: readonly CaptionWord[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSkip: (video: VideoObject, key?: string) => void;
  /** Goes on to what is cut by the words of the video. */
  onOpenText: (view: TextEditView) => void;
}

/** Unified smart trim sheet: free pause trimming + safe filler cuts in one tap, with review and manual cutting below. */
export function PausesPanel({
  designId,
  video,
  captionWords,
  open,
  onOpenChange,
  onSkip,
  onOpenText,
}: PausesPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string, values?: Record<string, string>) =>
    t(`features.studio.pauses.${name}`, values);
  const trimKey = (name: string, values?: Record<string, string>) =>
    t(`features.studio.trim.${name}`, values);
  const { heard, speech, envelope, level, setLevel, retry } = usePauses(
    designId,
    video,
    open,
  );
  useEffect(() => {
    if (open) trackEvent("studio_smart_trim_opened");
  }, [open]);
  const hasCaptions = Boolean(captionWords?.length);
  const analyzed = useMemo(() => {
    if (!speech || !captionWords?.length) return null;
    const items = textItems(captionWords, video, {
      speech,
      envelope: envelope ?? [],
    });
    const offers = offersFor(items, video, envelope ?? undefined);
    return { items, offers };
  }, [speech, envelope, captionWords, video]);
  const summary = useMemo(() => {
    if (!speech) return null;
    return buildSmartTrimSummary({
      video,
      speech,
      level,
      items: analyzed?.items,
      offers: analyzed?.offers,
      envelope,
    });
  }, [speech, video, level, analyzed, envelope]);

  const on = Boolean(video.skips?.length);
  const silentVideo = heard.state === "found" && speech?.length === 0;
  const hasWork = Boolean(
    summary && (summary.pauseCount > 0 || summary.autoIndices.length > 0),
  );
  const canApply = Boolean(summary && hasWork && !summary.applied);
  const longVideo =
    (summary?.before ?? composeSkips(video, { cuts: [], pauses: [] }).duration) >=
    LONG_VIDEO_THRESHOLD;
  const close = () => onOpenChange(false);
  const applyClean = () => {
    if (!summary) return;
    if (summary.tooShort) {
      toast.error(t("features.studio.textEdit.tooShort"));
      return;
    }
    trackEvent("studio_smart_trim_applied");
    onSkip(summary.preview, `smart-trim-${crypto.randomUUID()}`);
    close();
  };
  const restore = () => {
    onSkip(
      composeSkips(video, { pauses: [], cuts: [] }),
      `smart-trim-restore-${crypto.randomUUID()}`,
    );
    close();
  };

  const parts = summary
    ? [
        summary.pauseCount > 0
          ? trimKey("parts.pause", { count: formatCount(summary.pauseCount) })
          : null,
        summary.fillerCount > 0
          ? trimKey("parts.filler", { count: formatCount(summary.fillerCount) })
          : null,
        summary.retakeCount > 0
          ? trimKey("parts.retake", { count: formatCount(summary.retakeCount) })
          : null,
        summary.repeatCount > 0
          ? trimKey("parts.repeat", { count: formatCount(summary.repeatCount) })
          : null,
        summary.soundCount > 0
          ? trimKey("parts.sound", { count: formatCount(summary.soundCount) })
          : null,
      ].filter((item): item is string => Boolean(item))
    : [];

  const summaryText = () => {
    if (!summary || silentVideo) return key("noSpeech");
    if (!hasWork) return key("nothing");
    return key("result", {
      before: formatTime(summary.before),
      after: formatTime(summary.after),
    });
  };
  const heading = () => {
    if (!summary || silentVideo || !hasWork) return null;
    if (summary.applied) return trimKey("appliedHeading");
    return trimKey("savedHeading", { saved: formatTime(summary.saved) });
  };
  const mainAction = () => {
    if (heard.state === "failed") {
      return (
        <Button variant="tinted" onClick={retry}>
          {key("retry")}
        </Button>
      );
    }
    if (summary?.applied || silentVideo) {
      return (
        <Button variant="tinted" onClick={close}>
          {key("done")}
        </Button>
      );
    }
    return (
      <Button variant="brand" disabled={!canApply} onClick={applyClean}>
        <SparklesIcon aria-hidden />
        {trimKey("cleanAction")}
      </Button>
    );
  };

  const offersCount = analyzed?.offers.length ?? 0;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={trimKey("title")}
      description={trimKey("intro")}
      closeLabel={t("features.studio.close")}
      footer={
        <>
          {mainAction()}
          {on ? (
            <Button variant="plain" onClick={restore}>
              {key("restore")}
            </Button>
          ) : null}
        </>
      }
    >
      <div className="flex flex-col gap-block">
        {heard.state === "found" ? null : <AiNote>{key("note")}</AiNote>}
        {heard.state === "finding" ? (
          <div className="flex flex-col gap-2">
            <Progress value={heard.percent} aria-label={key("title")} />
            <Typography variant="footnote" numeric align="center">
              {key("finding", { percent: formatCount(heard.percent) })}
            </Typography>
          </div>
        ) : null}
        {heard.state === "failed" ? (
          <Typography render={<p role="alert" />} variant="subhead">
            {key("failed")}
          </Typography>
        ) : null}
        {heard.state === "found" ? (
          <>
            {silentVideo ? null : (
              <div className="flex flex-col gap-2">
                <ToggleGroup
                  aria-label={key("level")}
                  className="w-full"
                  value={[level]}
                  onValueChange={([next]) => {
                    const chosen = PAUSE_LEVELS.find((item) => item === next);
                    if (chosen) setLevel(chosen);
                  }}
                >
                  {PAUSE_LEVELS.map((item) => (
                    <ToggleGroupItem key={item} value={item} className="flex-1">
                      {key(`levels.${item}`)}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <Typography variant="footnote" tone="muted">
                  {key(`levelHints.${level}`)}
                </Typography>
              </div>
            )}
            <output className="flex flex-col gap-1 rounded-card glass-flat p-inset">
              {heading() ? (
                <Typography
                  render={<span />}
                  variant="headline"
                  weight="semibold"
                  numeric
                >
                  {heading()}
                </Typography>
              ) : null}
              {parts.length > 0 && !silentVideo ? (
                <Typography
                  render={<span />}
                  variant="subhead"
                  weight="medium"
                  numeric
                >
                  {parts.join(" · ")}
                </Typography>
              ) : null}
              <Typography
                render={<span />}
                variant="footnote"
                tone="muted"
                numeric
              >
                {summaryText()}
              </Typography>
            </output>
          </>
        ) : null}
        {silentVideo ? null : (
          <List variant="subtle">
            <ListButton
              navigates
              icon={<SparklesIcon aria-hidden />}
              description={trimKey("offersHint")}
              onClick={() => onOpenText("offers")}
            >
              <span className="flex items-center justify-between gap-2">
                <span>{trimKey("offers")}</span>
                {offersCount > 0 ? (
                  <Badge variant="outline" count={offersCount} />
                ) : null}
              </span>
            </ListButton>
            {longVideo ? (
              <ListButton
                navigates
                icon={<TextQuoteIcon aria-hidden />}
                description={trimKey("wordsHint")}
                onClick={() => onOpenText("words")}
              >
                {trimKey("words")}
              </ListButton>
            ) : null}
          </List>
        )}
        {!silentVideo && !longVideo ? (
          <List variant="subtle">
            <ListButton
              navigates
              icon={<TextQuoteIcon aria-hidden />}
              description={trimKey("wordsHint")}
              onClick={() => onOpenText("words")}
            >
              {trimKey("words")}
            </ListButton>
          </List>
        ) : null}
        {!silentVideo && !hasCaptions ? (
          <Typography variant="footnote" tone="muted">
            {trimKey("noCaptionHint")}
          </Typography>
        ) : null}
        <Typography variant="footnote" tone="muted">
          {key("private")}
        </Typography>
      </div>
    </ResponsivePanel>
  );
}
