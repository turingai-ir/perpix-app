import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { CaptionWord } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";
import { useKeyboardViewport } from "../../hooks/use-keyboard-viewport";
import type { Playhead } from "../../hooks/use-playhead";
import { formatTime } from "../../model/timeline";
import type { CaptionHighlight, CaptionObject } from "./caption-model";
import {
  nudgeWord,
  phraseRanges,
  removeWord,
  setWordEmoji,
  setWordEmphasis,
  setWordText,
  wordDesignTime,
} from "./caption-words";
import { wordCorrections } from "./dictionary/corrections";
import { overlayWords } from "./highlight/overlay";
import { downloadSrt } from "./subtitle-files";
import { suggestTerms, type TermSuggestion } from "./dictionary/dictionary";
import { DictionaryPanel } from "./dictionary/dictionary-panel";
import { SuggestionsPanel } from "./dictionary/suggestions-panel";
import { WordEditor } from "./word-editor";

const WORDS_PER_PHRASE = 6;

interface WordChipProps {
  index: number;
  text: string;
  selected: boolean;
  onPick: (index: number) => void;
}

/** One word of a phrase; re-renders only when it or its selection changes. */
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
  /** Shown with the words; the edits are made to the words themselves. */
  highlight?: CaptionHighlight;
  caption?: Pick<CaptionObject, "start" | "duration" | "offset">;
  playhead?: Playhead;
  onChange: (words: CaptionWord[]) => void;
  /** Puts the words back as they were made; absent when they are still so. */
  onRestore?: () => void;
}

/**
 * Phrase-grouped word editor: tapping a word seeks silently to its frame and shows its text
 * editor + optional audio preview in the reachable footer bar.
 */
export function CaptionEditPanel({
  open,
  onOpenChange,
  words,
  highlight,
  caption,
  playhead,
  onChange,
  onRestore,
}: CaptionEditPanelProps) {
  const { t } = useAppTranslate();
  const keyboard = useKeyboardViewport();
  const [picked, setPicked] = useState(0);
  const selected = Math.min(picked, Math.max(0, words.length - 1));
  const phrases = useMemo(() => phraseRanges(words, WORDS_PER_PHRASE), [words]);
  const latest = useRef(words);
  const [managing, setManaging] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [suggestions, setSuggestions] = useState<TermSuggestion[]>([]);
  // What the words said when the panel opened, to find what the user corrected.
  const opened = useRef<string[]>([]);
  useLayoutEffect(() => {
    latest.current = words;
  }, [words]);
  const push = (next: CaptionWord[]) => {
    latest.current = next;
    onChange(next);
  };
  const word = overlayWords(words, highlight)[selected];

  const seekWord = (index: number, startPlaying = false) => {
    const target = words[index];
    if (!playhead || !caption || !target) return;
    if (!startPlaying && playhead.playing) playhead.pause();
    playhead.seek(wordDesignTime(target, caption));
    if (startPlaying) playhead.play();
  };

  const selectWord = (index: number) => {
    setPicked(index);
    seekWord(index, false);
  };

  useEffect(() => {
    if (!open && playhead?.playing) playhead.pause();
  }, [open, playhead]);

  useEffect(() => {
    if (open) opened.current = latest.current.map((item) => item.text);
  }, [open]);

  const saveSubtitles = async () => {
    setDownloading(true);
    try {
      await downloadSrt(latest.current);
    } catch {
      toast.error(t("features.studio.caption.downloadFailed"));
    } finally {
      setDownloading(false);
    }
  };

  /** After the user is done: ask which of the corrections are terms worth keeping. A failed ask is not shown. */
  const offerTerms = async () => {
    const corrections = wordCorrections(
      opened.current,
      latest.current.map((item) => item.text),
    );
    opened.current = latest.current.map((item) => item.text);
    if (corrections.length === 0) return;
    try {
      setSuggestions(await suggestTerms(corrections));
    } catch {
      setSuggestions([]);
    }
  };

  useEffect(() => () => playhead?.pause(), [playhead]);

  return (
    <>
      <ResponsivePanel
        open={open}
        onOpenChange={(next) => {
          if (!next && playhead?.playing) playhead.pause();
          if (!next) void offerTerms();
          onOpenChange(next);
        }}
        size="lg"
        detent="tall"
        title={t("features.studio.caption.editTitle")}
        description={
          keyboard.open ? undefined : t("features.studio.caption.editHint")
        }
        closeLabel={t("features.studio.close")}
        footer={
          <div className="flex w-full flex-col gap-block">
            {word ? (
              <WordEditor
                word={word}
                index={selected}
                count={words.length}
                playhead={playhead}
                onPlayFromWord={
                  caption ? () => seekWord(selected, true) : undefined
                }
                onText={(text, index) =>
                  push(setWordText(latest.current, index, text))
                }
                onEmphasis={(emphasis) =>
                  push(setWordEmphasis(latest.current, selected, emphasis))
                }
                onEmoji={(emoji) =>
                  push(setWordEmoji(latest.current, selected, emoji ?? ""))
                }
                onNudge={(edge, delta) =>
                  push(nudgeWord(latest.current, selected, edge, delta))
                }
                onRemove={() => push(removeWord(latest.current, selected))}
                onMove={selectWord}
              />
            ) : null}
            <Button
              variant="tinted"
              onClick={() => {
                void offerTerms();
                onOpenChange(false);
              }}
            >
              {t("features.studio.caption.done")}
            </Button>
            {onRestore ? (
              <Button variant="ghost" onClick={onRestore}>
                {t("features.studio.caption.restoreOriginal")}
              </Button>
            ) : null}
            <div className="flex gap-group">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={() => setManaging(true)}
              >
                {t("features.studio.caption.dictionary.open")}
              </Button>
              <Button
                variant="ghost"
                className="flex-1"
                loading={downloading}
                onClick={() => void saveSubtitles()}
              >
                {t("features.studio.caption.downloadSrt")}
              </Button>
            </div>
          </div>
        }
      >
        <ol className="flex flex-col gap-group" data-testid="caption-words">
          {phrases.map(({ from, to }) => (
            <li key={from} className="flex flex-col gap-1">
              <Typography
                render={<span />}
                variant="caption"
                tone="muted"
                numeric
              >
                {formatTime((words[from]?.startMs ?? 0) / 1000)}
              </Typography>
              <div className="flex flex-wrap gap-1.5">
                {words.slice(from, to).map((item, offset) => (
                  <WordChip
                    key={from + offset}
                    index={from + offset}
                    text={item.text}
                    selected={from + offset === selected}
                    onPick={selectWord}
                  />
                ))}
              </div>
            </li>
          ))}
        </ol>
      </ResponsivePanel>
      <DictionaryPanel open={managing} onOpenChange={setManaging} />
      <SuggestionsPanel
        suggestions={suggestions}
        onClose={() => setSuggestions([])}
      />
    </>
  );
}
