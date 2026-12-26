import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { SearchIcon } from "@animateicons/react/lucide";
import { captionDirection, type CaptionWord } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import { ResponsivePanel } from "../../components/responsive-panel";
import { useKeyboardViewport } from "@/shared/hooks/use-keyboard-viewport";
import type { Playhead } from "../../hooks/use-playhead";
import { formatTime } from "../../model/timeline";
import type { CaptionHighlight, CaptionObject } from "./caption-model";
import { audibleWords } from "./audible-words";
import { CaptionWordTools } from "./caption-word-tools";
import {
  nudgeWord,
  phraseRanges,
  removeWord,
  setWordEmoji,
  setWordEmphasis,
  setWordText,
  wordDesignTime,
  wordsAsPlayed,
} from "./caption-words";
import { wordCorrections } from "./dictionary/corrections";
import { overlayWords } from "./highlight/overlay";
import { cleanCaptionWords, normalizeSearch } from "./persian-cleanup";
import { downloadSrt } from "./subtitle-files";
import { suggestTerms, type TermSuggestion } from "./dictionary/dictionary";
import { DictionaryPanel } from "./dictionary/dictionary-panel";
import { SuggestionsPanel } from "./dictionary/suggestions-panel";
import { WordEditor } from "./word-editor";

interface WordChipProps {
  index: number;
  text: string;
  emoji?: string;
  emphasis?: boolean;
  selected: boolean;
  /** Cut from the video: struck through, as in «بریدن از روی متن», which is where it comes back. */
  cut?: boolean;
  onPick: (index: number) => void;
}

/** One word of a phrase; re-renders only when it or its selection changes. */
const WordChip = memo(function WordChip({
  index,
  text,
  emoji,
  emphasis,
  selected,
  cut,
  onPick,
}: WordChipProps) {
  return (
    <Button
      size="sm"
      variant="outline"
      className={cn(
        !selected && emphasis && "border-primary/40 text-primary",
        cut && "line-through opacity-50",
      )}
      aria-pressed={selected}
      onClick={() => onPick(index)}
    >
      <bdi>{text || "…"}</bdi>
      {emoji ? <span aria-hidden>{emoji}</span> : null}
    </Button>
  );
});

interface CaptionEditPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  words: readonly CaptionWord[];
  /** Shown with the words; the edits are made to the words themselves. */
  highlight?: CaptionHighlight;
  caption?: Pick<CaptionObject, "start" | "duration" | "offset" | "skips">;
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
  const [query, setQuery] = useState("");
  const selected = Math.min(picked, Math.max(0, words.length - 1));
  const phrases = useMemo(() => phraseRanges(words), [words]);
  const latest = useRef(words);
  const listRef = useRef<HTMLOListElement>(null);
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
  const displayWords = useMemo(
    () => overlayWords(words, highlight),
    [words, highlight],
  );
  // The chips are the user's words: they run the caption's way, not the interface's.
  const direction = captionDirection(words.map((item) => item.text));
  const needle = normalizeSearch(query);
  const visiblePhrases = useMemo(() => {
    if (!needle) return phrases;
    return phrases.filter(({ from, to }) =>
      displayWords
        .slice(from, to)
        .some((item) => normalizeSearch(item.text).includes(needle)),
    );
  }, [phrases, displayWords, needle]);
  const word = displayWords[selected];
  const skips = caption?.skips;
  const heard = useMemo(
    () => new Set(audibleWords([...words], skips)),
    [words, skips],
  );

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

  const cleanText = () => {
    const { words: next, changed } = cleanCaptionWords(latest.current);
    if (changed === 0) {
      toast.info(t("features.studio.caption.cleanupNone"));
      return;
    }
    push(next);
    toast.success(
      t("features.studio.caption.cleanupDone", {
        count: formatCount(changed),
      }),
    );
  };

  const saveSubtitles = async () => {
    setDownloading(true);
    try {
      const delivery = await downloadSrt(
        wordsAsPlayed(latest.current, caption),
      );
      if (delivery === "saved") {
        toast.success(t("features.studio.caption.downloaded"));
      }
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
        // Not the search: its focus would bring the keyboard up over the words.
        initialFocus={listRef}
        title={t("features.studio.caption.editTitle")}
        description={
          keyboard.open ? undefined : t("features.studio.caption.editHint")
        }
        closeLabel={t("features.studio.close")}
        footer={
          <div className="flex w-full flex-col gap-2.5">
            {word ? (
              <div className="rounded-card border border-foreground/10 bg-foreground/[0.04] p-2.5">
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
              </div>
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
          </div>
        }
      >
        {words.length > 0 ? (
          <CaptionWordTools
            downloading={downloading}
            onOpenDictionary={() => setManaging(true)}
            onClean={cleanText}
            onDownload={() => void saveSubtitles()}
            onRestore={onRestore}
          />
        ) : null}
        {words.length > 0 ? (
          <div className="mb-3">
            <Input
              size="sm"
              variant="glass"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("features.studio.caption.searchWords")}
              aria-label={t("features.studio.caption.searchWords")}
              startIcon={<SearchIcon aria-hidden />}
              clearable
              onClear={() => setQuery("")}
              clearLabel={t("features.studio.caption.clearSearch")}
            />
          </div>
        ) : null}
        {needle && visiblePhrases.length === 0 ? (
          <Typography render={<output />} variant="footnote" tone="muted">
            {t("features.studio.caption.noWordsFound")}
          </Typography>
        ) : null}
        <ol
          ref={listRef}
          tabIndex={-1}
          className="flex flex-col gap-2 outline-none"
          data-testid="caption-words"
        >
          {visiblePhrases.map(({ from, to }) => (
            <li
              key={from}
              className="flex flex-col gap-1.5 rounded-card border border-foreground/8 bg-foreground/[0.03] p-2.5"
            >
              <Typography
                render={<span />}
                variant="caption"
                tone="muted"
                numeric
              >
                {formatTime((words[from]?.startMs ?? 0) / 1000)}
              </Typography>
              <div dir={direction} className="flex flex-wrap gap-1.5">
                {displayWords.slice(from, to).map((item, offset) => (
                  <WordChip
                    key={from + offset}
                    index={from + offset}
                    text={item.text}
                    emoji={item.emoji}
                    emphasis={item.emphasis}
                    selected={from + offset === selected}
                    cut={!heard.has(words[from + offset]!)}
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
