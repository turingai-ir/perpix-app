import { useId } from "react";

import { Button } from "@perpix/ui/components/button";
import { DialogDescription, DialogTitle } from "@perpix/ui/components/dialog";
import { Switch } from "@perpix/ui/components/switch";
import { Textarea } from "@perpix/ui/components/textarea";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount, formatLength } from "@/shared/utils/persian-format";
import { TEXT_SIZES, countWords, readingTime } from "./prompter";
import type { PrompterSettings } from "./prompter-settings";
import { SpeedSlider } from "./speed-slider";

/** Longer than anyone reads in the ten minutes a video may be. */
const LONGEST_SCRIPT = 15_000;

interface ScriptStepProps {
  settings: PrompterSettings;
  onChange: (patch: Partial<PrompterSettings>) => void;
  onNext: () => void;
  /** Opens the last video that was recorded, while the device still has it. */
  onLastTake?: () => void;
}

/** What the user is going to say, and how the text will move by while they say it. */
export function ScriptStep({
  settings,
  onChange,
  onNext,
  onLastTake,
}: ScriptStepProps) {
  const { t } = useAppTranslate();
  const id = useId();
  const key = (name: string, values?: Record<string, string>) =>
    t(`features.studio.recorder.${name}`, values);
  const { script, wordsPerMinute, textSize, followsVoice } = settings;
  const words = countWords(script);

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col gap-section">
      <div className="flex flex-col gap-group pe-12">
        <DialogTitle>{key("title")}</DialogTitle>
        <DialogDescription>{key("intro")}</DialogDescription>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-section overflow-y-auto overscroll-contain p-1">
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-script`} className="text-subhead font-medium">
            {key("script")}
          </label>
          <Textarea
            id={`${id}-script`}
            rows={8}
            dir="auto"
            // Each paragraph takes its own direction: a script may mix Persian and English lines.
            className="[unicode-bidi:plaintext]"
            maxLength={LONGEST_SCRIPT}
            value={script}
            placeholder={key("placeholder")}
            onChange={(event) => onChange({ script: event.target.value })}
          />
          <Typography variant="footnote" tone="muted" numeric>
            {words > 0
              ? key("length", {
                  words: formatCount(words),
                  time: formatLength(readingTime(script, wordsPerMinute)),
                })
              : key("noScript")}
          </Typography>
        </div>
        <SpeedSlider
          value={wordsPerMinute}
          onChange={(speed) => onChange({ wordsPerMinute: speed })}
        />
        <div className="flex flex-col gap-2">
          <Typography render={<span />} variant="subhead">
            {key("textSize")}
          </Typography>
          <ToggleGroup
            aria-label={key("textSize")}
            className="w-full"
            value={[textSize]}
            onValueChange={([next]) => {
              const size = TEXT_SIZES.find((item) => item === next);
              if (size) onChange({ textSize: size });
            }}
          >
            {TEXT_SIZES.map((size) => (
              <ToggleGroupItem key={size} value={size} className="flex-1">
                {key(`textSizes.${size}`)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={`${id}-voice`} className="flex flex-col gap-1">
            <Typography render={<span />} variant="subhead">
              {key("followsVoice")}
            </Typography>
            <Typography render={<span />} variant="footnote" tone="muted">
              {key("followsVoiceHint")}
            </Typography>
          </label>
          <Switch
            id={`${id}-voice`}
            checked={followsVoice}
            onCheckedChange={(checked) => onChange({ followsVoice: checked })}
          />
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-group">
        <Button variant="tinted" size="lg" onClick={onNext}>
          {key("toCamera")}
        </Button>
        {onLastTake ? (
          <Button variant="plain" onClick={onLastTake}>
            {key("lastTake")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
