import { SparklesIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Progress } from "@perpix/ui/components/progress";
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
import { PAUSE_LEVELS, withSkips } from "../../model/pauses";
import { formatTime } from "../../model/timeline";
import type { VideoObject } from "./video-model";

interface PausesPanelProps {
  designId: string;
  video: VideoObject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSkip: (video: VideoObject) => void;
}

/** Finds the pauses in a video's speech, says what each level would do to its length, and leaves them out. */
export function PausesPanel({
  designId,
  video,
  open,
  onOpenChange,
  onSkip,
}: PausesPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string, values?: Record<string, string>) =>
    t(`features.studio.pauses.${name}`, values);
  const { heard, level, setLevel, plan, retry } = usePauses(
    designId,
    video,
    open,
  );
  const on = Boolean(video.skips?.length);
  const silentVideo = heard.state === "found" && heard.speech.length === 0;
  const canApply = Boolean(plan && plan.skips.length > 0 && !plan.applied);
  const close = () => onOpenChange(false);
  const put = (skips: NonNullable<VideoObject["skips"]>) => {
    onSkip(withSkips(video, skips));
    close();
  };

  const summary = () => {
    if (!plan || silentVideo) return key("noSpeech");
    if (plan.skips.length === 0) return key("nothing");
    return key("result", {
      before: formatTime(plan.before),
      after: formatTime(plan.after),
    });
  };
  const heading = () => {
    if (!plan || plan.skips.length === 0) return null;
    if (plan.applied) return key("applied");
    return key("found", { count: formatCount(plan.skips.length) });
  };
  const mainAction = () => {
    if (heard.state === "failed") {
      return (
        <Button variant="tinted" onClick={retry}>
          {key("retry")}
        </Button>
      );
    }
    if (plan?.applied || silentVideo) {
      return (
        <Button variant="tinted" onClick={close}>
          {key("done")}
        </Button>
      );
    }
    return (
      <Button
        variant="brand"
        disabled={!canApply}
        onClick={() => plan && put(plan.skips)}
      >
        <SparklesIcon aria-hidden />
        {key("apply")}
      </Button>
    );
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="half"
      title={key("title")}
      description={key("intro")}
      closeLabel={t("features.studio.close")}
      footer={
        <>
          {mainAction()}
          {on ? (
            <Button variant="plain" onClick={() => put([])}>
              {key("restore")}
            </Button>
          ) : null}
        </>
      }
    >
      <div className="flex flex-col gap-block">
        <AiNote>{key("note")}</AiNote>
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
                  variant="subhead"
                  weight="medium"
                  numeric
                >
                  {heading()}
                </Typography>
              ) : null}
              <Typography
                render={<span />}
                variant="footnote"
                tone="muted"
                numeric
              >
                {summary()}
              </Typography>
            </output>
          </>
        ) : null}
        <Typography variant="footnote" tone="muted">
          {key("private")}
        </Typography>
      </div>
    </ResponsivePanel>
  );
}
