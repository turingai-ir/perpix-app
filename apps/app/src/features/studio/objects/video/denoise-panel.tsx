import { CircleCheckIcon, SparklesIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Progress } from "@perpix/ui/components/progress";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { AiNote } from "../../components/ai-note";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { DenoiseState } from "../../hooks/use-video-denoise";

const POINTS = ["time", "clean"] as const;

interface DenoisePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: DenoiseState;
  /** 0 to 100 while the clean sound is being made. */
  percent: number | null;
  hasClean: boolean;
  enabled: boolean;
  onToggleEnabled: (enabled: boolean) => void;
  onStart: () => void;
  onCancel: () => void;
  onRemove: () => void;
}

/** The AI noise remover of a video's sound: what it does, then its progress, then instant A/B compare. */
export function DenoisePanel({
  open,
  onOpenChange,
  state,
  percent,
  hasClean,
  enabled,
  onToggleEnabled,
  onStart,
  onCancel,
  onRemove,
}: DenoisePanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string, values?: Record<string, string | number>) =>
    t(`features.studio.denoise.${name}`, values);
  const shown = (percent ?? 0).toLocaleString("fa-IR");

  const footer = {
    off: (
      <Button variant="brand" onClick={onStart}>
        <SparklesIcon aria-hidden />
        {key("start")}
      </Button>
    ),
    working: (
      <Button variant="subtle" onClick={onCancel}>
        {key("cancel")}
      </Button>
    ),
    on: (
      <>
        <Button variant="tinted" onClick={() => onOpenChange(false)}>
          {key("done")}
        </Button>
        <Button variant="plain" onClick={onRemove}>
          {key("remove")}
        </Button>
      </>
    ),
  }[state];

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="half"
      title={key("title")}
      description={key("intro")}
      closeLabel={t("features.studio.close")}
      footer={footer}
    >
      <div className="flex flex-col gap-block">
        <AiNote>{key("note")}</AiNote>
        {state === "working" ? (
          <div className="flex flex-col gap-2">
            <Progress
              value={percent ?? 0}
              aria-label={key("progress", { percent: shown })}
            />
            <Typography
              render={<output />}
              variant="footnote"
              numeric
              align="center"
            >
              {key("progress", { percent: shown })}
            </Typography>
          </div>
        ) : null}
        {hasClean && state !== "working" ? (
          <ToggleGroup
            aria-label={key("compare.label")}
            className="w-full"
            value={[enabled ? "clean" : "original"]}
            onValueChange={([next]) => {
              if (next === "clean") onToggleEnabled(true);
              if (next === "original") onToggleEnabled(false);
            }}
          >
            <ToggleGroupItem value="original" className="flex-1">
              {key("compare.original")}
            </ToggleGroupItem>
            <ToggleGroupItem value="clean" className="flex-1">
              {key("compare.clean")}
            </ToggleGroupItem>
          </ToggleGroup>
        ) : null}
        {state === "on" ? (
          <div className="flex items-start gap-2">
            <CircleCheckIcon
              className="mt-1 shrink-0 text-success"
              aria-hidden
            />
            <div className="flex flex-col gap-1">
              <Typography variant="subhead" weight="medium">
                {key("applied")}
              </Typography>
              <Typography variant="footnote" tone="muted">
                {key("captionNote")}
              </Typography>
            </div>
          </div>
        ) : null}
        {state === "off" ? (
          <ul className="flex flex-col gap-2 rounded-card glass-flat p-inset">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span
                  className="mt-2 size-2 shrink-0 rounded-full bg-primary"
                  aria-hidden
                />
                <Typography variant="subhead" tone="muted">
                  {key(`points.${point}`)}
                </Typography>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </ResponsivePanel>
  );
}
