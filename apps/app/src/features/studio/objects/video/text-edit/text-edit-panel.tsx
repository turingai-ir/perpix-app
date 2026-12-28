import { SparklesIcon } from "@animateicons/react/lucide";
import { useRef, useState } from "react";
import { UndoIcon } from "@animateicons/react/lucide";

import { AiNote } from "../../../components/ai-note";
import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { trackEvent } from "@/shared/lib/analytics";
import { formatCount } from "@/shared/utils/persian-format";
import { ResponsivePanel } from "../../../components/responsive-panel";
import { formatTime } from "../../../model/timeline";
import { cutItems } from "../../../model/word-cuts";
import type { CanvasSize } from "../../base";
import type { VideoObject } from "../video-model";
import { PunchSwitch } from "./punch-switch";
import { SentenceList } from "./sentence-list";
import { SuggestionsView } from "./suggestions-view";
import {
  listOffers,
  pickedByDefault,
  useTextEdit,
  type Listed,
  type TextEditOptions,
} from "./use-text-edit";

/** What the sheet opens on: what is likely not wanted, or the whole text. */
export type TextEditView = "offers" | "words";

interface TextEditPanelProps extends Omit<TextEditOptions, "onDone"> {
  canvas: CanvasSize;
  initialView: TextEditView;
  /** Has the words of a video written, the way the caption button does. */
  onWriteWords: (video: VideoObject) => void;
  /** Opens the caption spelling editor when the user came here looking to fix typos. */
  onFixCaption?: (captionId: string) => void;
  onClose: () => void;
}

const key = (name: string) => `features.studio.textEdit.${name}`;

/** Seconds; less is rounding, not a cut. */
const SHORTENED = 0.1;

/** Editing videos by their words: the text, and what could be cut from it. Mounted while open. */
export function TextEditPanel({
  canvas,
  initialView,
  onWriteWords,
  onFixCaption,
  onClose,
  ...options
}: TextEditPanelProps) {
  const { t } = useAppTranslate();
  const [said, setSaid] = useState("");
  const [reviewing, setReviewing] = useState(initialView === "offers");
  const [choices, setChoices] = useState<ReadonlyMap<string, boolean>>(
    new Map(),
  );
  const listRef = useRef<HTMLDivElement>(null);
  const edit = useTextEdit({
    ...options,
    onDone: (what) => {
      if (what === "tooShort") toast.error(t(key("tooShort")));
      else setSaid(t(key(what)));
    },
  });
  const { sections, videos, lengths, chosen, picked, selection } = edit;
  const unwritten = videos.find(
    (video) => !sections.some((section) => section.video.id === video.id),
  );

  const offers = listOffers(sections);
  const isPicked = (listed: Listed) =>
    choices.get(listed.key) ?? pickedByDefault(listed);
  const going = offers.filter(isPicked);
  const previewAfter = going.length
    ? sections.reduce((total, section) => {
        const indices = going
          .filter((item) => item.section.video.id === section.video.id)
          .flatMap((item) => item.offer.indices);
        const next = indices.length
          ? cutItems(section.video, section.items, indices, section.envelope)
          : section.video;
        return total + next.duration;
      }, 0)
    : lengths.after;
  const firstCaptionId = sections[0]?.captionId;
  const cutOffers = () => {
    const byVideo = new Map<string, number[]>();
    for (const { section, offer } of going) {
      const list = byVideo.get(section.video.id) ?? [];
      byVideo.set(section.video.id, [...list, ...offer.indices]);
    }
    trackEvent("studio_text_cut_applied");
    edit.cutMany(byVideo);
    setReviewing(false);
  };

  const close = () => {
    edit.close();
    onClose();
  };
  const write = () => {
    if (!unwritten) return;
    close();
    onWriteWords(unwritten);
  };

  const undoButton = (
    <Button
      size="icon"
      variant="ghost"
      aria-label={t(key("undo"))}
      disabled={!edit.canUndo}
      onClick={edit.undo}
    >
      <UndoIcon aria-hidden />
    </Button>
  );

  const textFooter = () => {
    if (!picked || !selection || chosen.length === 0) {
      return (
        <div className="flex w-full items-center justify-between gap-2">
          <Typography variant="footnote">{t(key("hint"))}</Typography>
          {undoButton}
        </div>
      );
    }
    const first = picked.items[chosen[0]!]!;
    return (
      <div className="flex w-full flex-wrap items-center gap-2">
        <Button
          variant="tinted"
          className="flex-1"
          onClick={() => {
            if (!edit.allCut) trackEvent("studio_text_cut_applied");
            edit.apply();
          }}
        >
          {t(key(edit.allCut ? "restore" : "cut"))}
        </Button>
        <Button
          variant="outline"
          onClick={() => edit.play(picked, first.start)}
        >
          {t(key("play"))}
        </Button>
        {edit.canKeepOnly ? (
          <Button
            variant="outline"
            onClick={() => {
              trackEvent("studio_text_keep_only");
              edit.keepOnly();
            }}
          >
            {t(key("keepOnly"))}
          </Button>
        ) : null}
        {edit.wholeSentence ? (
          <Button variant="ghost" onClick={edit.clear}>
            {t(key("clear"))}
          </Button>
        ) : (
          <Button variant="outline" onClick={edit.pickWhole}>
            {t(key("whole"))}
          </Button>
        )}
        {undoButton}
      </div>
    );
  };

  const footer = () => {
    if (sections.length === 0) return undefined;
    if (!reviewing) return textFooter();
    return (
      <div className="flex w-full items-center gap-2">
        {offers.length > 0 ? (
          <Button
            variant="tinted"
            className="flex-1"
            disabled={going.length === 0}
            onClick={cutOffers}
          >
            {t(key("apply"), { count: formatCount(going.length) })}
          </Button>
        ) : null}
        <Button variant="ghost" onClick={() => setReviewing(false)}>
          {t(key("back"))}
        </Button>
      </div>
    );
  };

  const body = () => {
    if (sections.length === 0) {
      return (
        <div className="flex flex-col items-start gap-block">
          <AiNote>{t(key("intro"))}</AiNote>
          <Button variant="brand" onClick={write}>
            <SparklesIcon aria-hidden />
            {t(key("write"))}
          </Button>
          <Typography variant="footnote">{t(key("quota"))}</Typography>
        </div>
      );
    }
    if (reviewing) {
      return (
        <div className="flex flex-col gap-block">
          {lengths.before - previewAfter < SHORTENED ? null : (
            <Typography variant="headline" weight="semibold" numeric>
              {t(key("length"), {
                before: formatTime(lengths.before),
                after: formatTime(previewAfter),
              })}
            </Typography>
          )}
          <SuggestionsView
            offers={offers}
            isPicked={isPicked}
            onPick={(keys, value) =>
              setChoices((map) => {
                const next = new Map(map);
                keys.forEach((name) => next.set(name, value));
                return next;
              })
            }
            edit={edit}
          />
          <PunchSwitch videos={videos} canvas={canvas} onSkip={options.onSkip} />
        </div>
      );
    }
    return (
      <div ref={listRef} tabIndex={-1} className="flex flex-col gap-block">
        {lengths.before - lengths.after < SHORTENED ? null : (
          <Typography variant="headline" weight="semibold" numeric>
            {t(key("length"), {
              before: formatTime(lengths.before),
              after: formatTime(lengths.after),
            })}
          </Typography>
        )}
        {firstCaptionId && onFixCaption ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-card glass-flat p-3">
            <Typography variant="footnote" tone="muted">
              {t(key("cutOnlyNote"))}
            </Typography>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                trackEvent("studio_caption_fix_jumped");
                close();
                onFixCaption(firstCaptionId);
              }}
            >
              {t(key("editCaptionLink"))}
            </Button>
          </div>
        ) : null}
        {edit.listening ? (
          <Typography variant="footnote" role="status">
            {t(key("listening"))}
          </Typography>
        ) : null}
        {offers.length > 0 ? (
          <div className="flex items-center justify-between gap-3 rounded-card glass-flat p-3">
            <Typography variant="subhead">
              {t(key("found"), { count: formatCount(offers.length) })}
            </Typography>
            <Button variant="glass" onClick={() => setReviewing(true)}>
              {t(key("review"))}
            </Button>
          </div>
        ) : null}
        {sections.map((section) => (
          <section key={section.video.id}>
            {videos.length > 1 ? (
              <Typography render={<h3 />} variant="footnote" weight="semibold">
                {t(key("video"), { number: formatCount(section.number) })}
              </Typography>
            ) : null}
            <SentenceList section={section} edit={edit} />
          </section>
        ))}
        {unwritten ? (
          <Button variant="outline" onClick={write}>
            {t(key("write"))}
          </Button>
        ) : null}
        <PunchSwitch videos={videos} canvas={canvas} onSkip={options.onSkip} />
      </div>
    );
  };

  return (
    <ResponsivePanel
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
      size="lg"
      detent="tall"
      initialFocus={listRef}
      title={t(`features.studio.trim.${reviewing ? "offers" : "words"}`)}
      description={
        sections.length > 0 && !reviewing ? t(key("how")) : undefined
      }
      closeLabel={t("features.studio.close")}
      footer={footer()}
    >
      <span className="sr-only" role="status">
        {said}
      </span>
      {body()}
    </ResponsivePanel>
  );
}
