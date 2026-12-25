import { useEffect, useRef, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SparklesIcon,
  TrashIcon,
  XIcon,
} from "@animateicons/react/lucide";

import type { CaptionWord } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { cn } from "@perpix/ui/lib/utils";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import { NudgeButton } from "../../components/nudge-button";
import { usePlaying, type Playhead } from "../../hooks/use-playhead";
import { formatTime } from "../../model/timeline";
import { WORD_STEP_MS } from "./caption-words";
import { EmojiStrip } from "./emoji-picker";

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
      variant="outline"
      className={cn(playing && "selected-state")}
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

/** Focused word editor: prev/next navigation, text correction, compact toggles, and optional timing/emoji trays. */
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
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [timingOpen, setTimingOpen] = useState(false);

  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          shape="pill"
          disabled={index === 0}
          aria-label={t("features.studio.caption.previousWord")}
          onClick={() => onMove(index - 1)}
        >
          <ChevronRightIcon className="ltr:rotate-180" aria-hidden />
        </Button>
        <Input
          className="h-9 flex-1"
          dir="auto"
          aria-label={t("features.studio.caption.word", {
            number: formatCount(index + 1),
          })}
          value={typed.text}
          onChange={(event) => typed.change(event.target.value)}
          onBlur={typed.flush}
        />
        <Button
          variant="ghost"
          size="icon-sm"
          shape="pill"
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
          variant="ghost"
          size="icon-sm"
          shape="pill"
          className="text-destructive"
          aria-label={t("features.studio.caption.removeWord")}
          onClick={onRemove}
        >
          <TrashIcon aria-hidden />
        </Button>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 gap-1.5"
          aria-pressed={word.emphasis === true}
          onClick={() => onEmphasis(word.emphasis !== true)}
        >
          <SparklesIcon className="size-3.5" aria-hidden />
          {t("features.studio.caption.keyWord")}
        </Button>
        <div className="flex flex-1 items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "flex-1 gap-1.5",
              (word.emoji || emojiOpen) && "selected-state",
            )}
            aria-expanded={emojiOpen}
            onClick={() => {
              setEmojiOpen((open) => !open);
              setTimingOpen(false);
            }}
          >
            <span aria-hidden>{word.emoji ?? "😊"}</span>
            {t("features.studio.caption.emoji.title")}
          </Button>
          {word.emoji ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("features.studio.caption.emoji.remove")}
              onClick={() => onEmoji(undefined)}
            >
              <XIcon aria-hidden />
            </Button>
          ) : null}
        </div>
        <Button
          variant="outline"
          size="icon-sm"
          className={cn(
            "[html[data-keyboard]_&]:hidden",
            timingOpen && "selected-state",
          )}
          aria-expanded={timingOpen}
          aria-label={t("features.studio.caption.exactTiming")}
          title={t("features.studio.caption.exactTiming")}
          onClick={() => {
            setTimingOpen((open) => !open);
            setEmojiOpen(false);
          }}
        >
          <ClockIcon aria-hidden />
        </Button>
      </div>

      {emojiOpen ? <EmojiStrip value={word.emoji} onPick={onEmoji} /> : null}

      {timingOpen ? (
        <div className="grid grid-cols-2 gap-group rounded-control border border-foreground/8 bg-foreground/[0.03] p-2 [html[data-keyboard]_&]:hidden">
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
      ) : null}
    </div>
  );
}
