import { useEffect, useRef, useState } from "react";
import {
  CaretLeftIcon,
  CaretRightIcon,
  MinusIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import type { CaptionWord } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { useAppTranslate } from "@/shared/hooks";
import { NudgeButton } from "../../components/nudge-button";
import { formatTime } from "../../model/timeline";
import { WORD_STEP_MS } from "./caption-words";

interface TimeStepperProps {
  label: string;
  ms: number;
  onStep: (deltaMs: number) => void;
}

function TimeStepper({ label, ms, onStep }: TimeStepperProps) {
  const { t } = useAppTranslate();
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="gap-tight flex items-center justify-between">
        <NudgeButton
          label={t("features.studioV2.caption.earlier", { what: label })}
          onStep={() => onStep(-WORD_STEP_MS)}
        >
          <MinusIcon aria-hidden />
        </NudgeButton>
        <output className="text-sm font-medium tabular-nums">
          {formatTime(ms / 1000)}
        </output>
        <NudgeButton
          label={t("features.studioV2.caption.later", { what: label })}
          onStep={() => onStep(WORD_STEP_MS)}
        >
          <PlusIcon aria-hidden />
        </NudgeButton>
      </div>
    </div>
  );
}

/** How long typing pauses before the text is applied to the caption: each application redraws it on the canvas. */
const TYPING_PAUSE_MS = 250;

/**
 * The text of a word while it is typed: shown at once, and handed on once typing pauses, when the field is left,
 * or when another word is picked, so a key press never waits for the caption to be laid out and drawn again.
 */
function useTypedText(
  index: number,
  value: string,
  onText: (text: string, index: number) => void,
) {
  const [text, setText] = useState(value);
  const pending = useRef<{ index: number; text: string } | null>(null);
  const timer = useRef<number>(0);
  const hand = useRef(onText);
  useEffect(() => {
    hand.current = onText;
  });

  const flush = () => {
    window.clearTimeout(timer.current);
    const waiting = pending.current;
    pending.current = null;
    if (waiting) hand.current(waiting.text, waiting.index);
  };
  // What is typed is handed on when another word is picked or the panel goes.
  useEffect(() => flush, [index]);
  // What changed from outside (another word, an undo) shows, unless the user is in the middle of typing.
  useEffect(() => {
    if (!pending.current) setText(value);
  }, [index, value]);

  return {
    text,
    flush,
    change: (next: string) => {
      setText(next);
      pending.current = { index, text: next };
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, TYPING_PAUSE_MS);
    },
  };
}

interface WordEditorProps {
  word: CaptionWord;
  index: number;
  count: number;
  onText: (text: string, index: number) => void;
  onNudge: (edge: "start" | "end", deltaMs: number) => void;
  onRemove: () => void;
  onMove: (to: number) => void;
}

/** The one selected word: its text first, then when it starts and ends, and a way to the words around it. */
export function WordEditor({
  word,
  index,
  count,
  onText,
  onNudge,
  onRemove,
  onMove,
}: WordEditorProps) {
  const { t } = useAppTranslate();
  const typed = useTypedText(index, word.text, onText);
  return (
    <div className="flex w-full flex-col gap-group">
      <div className="gap-tight flex items-center">
        <Button
          variant="plain"
          size="icon"
          disabled={index === 0}
          aria-label={t("features.studioV2.caption.previousWord")}
          onClick={() => onMove(index - 1)}
        >
          <CaretRightIcon className="ltr:rotate-180" aria-hidden />
        </Button>
        <Input
          className="flex-1"
          aria-label={t("features.studioV2.caption.word", {
            number: index + 1,
          })}
          value={typed.text}
          onChange={(event) => typed.change(event.target.value)}
          onBlur={typed.flush}
        />
        <Button
          variant="plain"
          size="icon"
          disabled={index >= count - 1}
          aria-label={t("features.studioV2.caption.nextWord")}
          onClick={() => onMove(index + 1)}
        >
          <CaretLeftIcon className="ltr:rotate-180" aria-hidden />
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-group">
        <TimeStepper
          label={t("features.studioV2.caption.starts")}
          ms={word.startMs}
          onStep={(delta) => onNudge("start", delta)}
        />
        <TimeStepper
          label={t("features.studioV2.caption.ends")}
          ms={word.endMs}
          onStep={(delta) => onNudge("end", delta)}
        />
      </div>
      <Button
        variant="plain"
        className="self-start text-destructive"
        onClick={onRemove}
      >
        <TrashIcon aria-hidden />
        {t("features.studioV2.caption.removeWord")}
      </Button>
    </div>
  );
}
