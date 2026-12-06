import { useLayoutEffect, useRef } from "react";
import { MinusIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";

import type { CaptionWord } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { ToolbarButton } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import { NudgeButton } from "../../components/nudge-button";
import { ResponsivePanel } from "../../components/responsive-panel";
import { formatTime } from "../../model/timeline";
import {
  WORD_STEP_MS,
  nudgeWord,
  removeWord,
  setWordText,
} from "./caption-words";

interface TimeStepperProps {
  label: string;
  ms: number;
  onStep: (deltaMs: number) => void;
}

function TimeStepper({ label, ms, onStep }: TimeStepperProps) {
  const { t } = useAppTranslate();
  return (
    <div
      className="gap-tight flex items-center"
      role="group"
      aria-label={label}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      <NudgeButton
        label={t("features.studioV2.caption.earlier", { what: label })}
        onStep={() => onStep(-WORD_STEP_MS)}
      >
        <MinusIcon aria-hidden />
      </NudgeButton>
      <output className="min-w-12 text-center text-xs tabular-nums">
        {formatTime(ms / 1000)}
      </output>
      <NudgeButton
        label={t("features.studioV2.caption.later", { what: label })}
        onStep={() => onStep(WORD_STEP_MS)}
      >
        <PlusIcon aria-hidden />
      </NudgeButton>
    </div>
  );
}

interface CaptionEditPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  words: readonly CaptionWord[];
  onChange: (words: CaptionWord[]) => void;
}

/** Every word of a caption with its text and the moment it starts and ends, to correct what was heard. */
export function CaptionEditPanel({
  open,
  onOpenChange,
  words,
  onChange,
}: CaptionEditPanelProps) {
  const { t } = useAppTranslate();
  // A held nudge steps from the latest words, which are one render behind.
  const latest = useRef(words);
  useLayoutEffect(() => {
    latest.current = words;
  }, [words]);
  const push = (next: CaptionWord[]) => {
    latest.current = next;
    onChange(next);
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("features.studioV2.caption.editTitle")}
      description={t("features.studioV2.caption.editHint")}
      closeLabel={t("features.studioV2.close")}
      footer={
        <Button onClick={() => onOpenChange(false)}>
          {t("features.studioV2.caption.done")}
        </Button>
      }
    >
      <ul className="gap-tight flex flex-col" data-testid="caption-words">
        {words.map((word, index) => (
          <li key={index} className="gap-tight flex flex-wrap items-center">
            <Input
              className="min-w-32 flex-1"
              aria-label={t("features.studioV2.caption.word", {
                number: index + 1,
              })}
              value={word.text}
              onChange={(event) =>
                push(setWordText(latest.current, index, event.target.value))
              }
            />
            <TimeStepper
              label={t("features.studioV2.caption.starts")}
              ms={word.startMs}
              onStep={(delta) =>
                push(nudgeWord(latest.current, index, "start", delta))
              }
            />
            <TimeStepper
              label={t("features.studioV2.caption.ends")}
              ms={word.endMs}
              onStep={(delta) =>
                push(nudgeWord(latest.current, index, "end", delta))
              }
            />
            <ToolbarButton
              aria-label={t("features.studioV2.caption.removeWord")}
              onClick={() => push(removeWord(latest.current, index))}
            >
              <TrashIcon aria-hidden />
            </ToolbarButton>
          </li>
        ))}
      </ul>
    </ResponsivePanel>
  );
}
