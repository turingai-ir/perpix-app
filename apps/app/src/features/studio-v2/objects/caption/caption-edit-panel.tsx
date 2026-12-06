import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";

import type { CaptionWord } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";
import { formatTime } from "../../model/timeline";
import {
  nudgeWord,
  phraseRanges,
  removeWord,
  setWordText,
} from "./caption-words";
import { WordEditor } from "./word-editor";

const WORDS_PER_PHRASE = 6;

interface WordChipProps {
  index: number;
  text: string;
  selected: boolean;
  onPick: (index: number) => void;
}

/** One word of a phrase; it is drawn again only when it or its selection changes, not on every key typed elsewhere. */
const WordChip = memo(function WordChip({
  index,
  text,
  selected,
  onPick,
}: WordChipProps) {
  return (
    <Button
      size="default"
      variant={selected ? "tinted" : "outline"}
      aria-pressed={selected}
      onClick={() => onPick(index)}
    >
      <bdi>{text || "…"}</bdi>
    </Button>
  );
});

interface CaptionEditPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  words: readonly CaptionWord[];
  onChange: (words: CaptionWord[]) => void;
}

/**
 * The caption read as phrases, as on a phone's own text editor: touch a word to select it, and its text and
 * timing are corrected in the bar below, which stays in reach while the phrases scroll.
 */
export function CaptionEditPanel({
  open,
  onOpenChange,
  words,
  onChange,
}: CaptionEditPanelProps) {
  const { t } = useAppTranslate();
  const [picked, setPicked] = useState(0);
  const selected = Math.min(picked, Math.max(0, words.length - 1));
  const phrases = useMemo(() => phraseRanges(words, WORDS_PER_PHRASE), [words]);
  // A held nudge steps from the latest words, which are one render behind.
  const latest = useRef(words);
  useLayoutEffect(() => {
    latest.current = words;
  }, [words]);
  const push = (next: CaptionWord[]) => {
    latest.current = next;
    onChange(next);
  };
  const word = words[selected];

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("features.studioV2.caption.editTitle")}
      description={t("features.studioV2.caption.editHint")}
      closeLabel={t("features.studioV2.close")}
      footer={
        <div className="flex w-full flex-col gap-block">
          {word ? (
            <WordEditor
              word={word}
              index={selected}
              count={words.length}
              onText={(text, index) =>
                push(setWordText(latest.current, index, text))
              }
              onNudge={(edge, delta) =>
                push(nudgeWord(latest.current, selected, edge, delta))
              }
              onRemove={() => push(removeWord(latest.current, selected))}
              onMove={setPicked}
            />
          ) : null}
          <Button onClick={() => onOpenChange(false)}>
            {t("features.studioV2.caption.done")}
          </Button>
        </div>
      }
    >
      <ol className="flex flex-col gap-group" data-testid="caption-words">
        {phrases.map(({ from, to }) => (
          <li key={from} className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatTime((words[from]?.startMs ?? 0) / 1000)}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {words.slice(from, to).map((item, offset) => (
                <WordChip
                  key={from + offset}
                  index={from + offset}
                  text={item.text}
                  selected={from + offset === selected}
                  onPick={setPicked}
                />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </ResponsivePanel>
  );
}
