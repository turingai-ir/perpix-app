import { useEffect, useRef, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  TrashIcon,
} from "@animateicons/react/lucide";

import type { CaptionWord } from "@perpix/caption-renderer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { NudgeButton } from "../../components/nudge-button";
import { usePlaying, type Playhead } from "../../hooks/use-playhead";
import { formatTime } from "../../model/timeline";
import { WORD_STEP_MS } from "./caption-words";
import { EmojiPicker } from "./emoji-picker";

interface TimeStepperProps {
  label: string;
  ms: number;
  onStep: (deltaMs: number) => void;
}

function TimeStepper({ label, ms, onStep }: TimeStepperProps) {
  const { t } = useAppTranslate();
  return (
    <fieldset className="flex flex-col gap-1 border-0 p-0">
      <legend className="text-caption text-muted-foreground">{label}</legend>
      <div className="gap-tight flex items-center justify-between">
        <NudgeButton
          label={t("features.studio.caption.earlier", { what: label })}
          onStep={() => onStep(-WORD_STEP_MS)}
        >
          <MinusIcon aria-hidden />
        </NudgeButton>
        <Typography render={<output />} variant="subhead" numeric>
          {formatTime(ms / 1000)}
        </Typography>
        <NudgeButton
          label={t("features.studio.caption.later", { what: label })}
          onStep={() => onStep(WORD_STEP_MS)}
        >
          <PlusIcon aria-hidden />
        </NudgeButton>
      </div>
    </fieldset>
  );
}

const TYPING_PAUSE_MS = 250;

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
  useEffect(() => flush, [index]);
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
  playhead?: Playhead;
  onPlayFromWord?: () => void;
  onText: (text: string, index: number) => void;
  onEmphasis: (emphasis: boolean) => void;
  onEmoji: (emoji: string | undefined) => void;
  onNudge: (edge: "start" | "end", deltaMs: number) => void;
  onRemove: () => void;
  onMove: (to: number) => void;
}

function PlayWordButton({
  playhead,
  onPlayFromWord,
}: {
  playhead: Playhead;
  onPlayFromWord: () => void;
}) {
  const { t } = useAppTranslate();
  const playing = usePlaying(playhead);
  return (
    <Button
      variant={playing ? "tinted" : "outline"}
      size="icon"
      aria-label={t(
        playing
          ? "features.studio.caption.pauseWord"
          : "features.studio.caption.playFromWord",
      )}
      onClick={() => (playing ? playhead.pause() : onPlayFromWord())}
    >
      {playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
    </Button>
  );
}

/** Focused word editor: prev/next navigation, text correction, audio play toggle, and collapsible timing nudges. */
export function WordEditor({
  word,
  index,
  count,
  playhead,
  onPlayFromWord,
  onText,
  onEmphasis,
  onEmoji,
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
          aria-label={t("features.studio.caption.previousWord")}
          onClick={() => onMove(index - 1)}
        >
          <ChevronRightIcon className="ltr:rotate-180" aria-hidden />
        </Button>
        <Input
          className="flex-1"
          aria-label={t("features.studio.caption.word", {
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
          aria-label={t("features.studio.caption.nextWord")}
          onClick={() => onMove(index + 1)}
        >
          <ChevronLeftIcon className="ltr:rotate-180" aria-hidden />
        </Button>
        {playhead && onPlayFromWord ? (
          <PlayWordButton playhead={playhead} onPlayFromWord={onPlayFromWord} />
        ) : null}
        <Button
          variant="plain"
          size="icon"
          className="text-destructive"
          aria-label={t("features.studio.caption.removeWord")}
          onClick={onRemove}
        >
          <TrashIcon aria-hidden />
        </Button>
      </div>
      <Button
        variant={word.emphasis ? "tinted" : "outline"}
        size="sm"
        aria-pressed={word.emphasis === true}
        onClick={() => onEmphasis(word.emphasis !== true)}
      >
        {t("features.studio.caption.keyWord")}
      </Button>
      <EmojiPicker value={word.emoji} onPick={onEmoji} />
      <Accordion variant="plain" className="[html[data-keyboard]_&]:hidden">
        <AccordionItem value="timing">
          <AccordionTrigger className="px-1 py-2 text-footnote text-muted-foreground">
            {t("features.studio.caption.exactTiming")}
          </AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-2 gap-group pt-1 pb-2">
              <TimeStepper
                label={t("features.studio.caption.starts")}
                ms={word.startMs}
                onStep={(delta) => onNudge("start", delta)}
              />
              <TimeStepper
                label={t("features.studio.caption.ends")}
                ms={word.endMs}
                onStep={(delta) => onNudge("end", delta)}
              />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
