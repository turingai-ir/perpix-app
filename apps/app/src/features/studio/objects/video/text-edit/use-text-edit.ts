import { useMemo, useRef, useState } from "react";

import { captionsOfVideo } from "../../../model/caption-link";
import { composeSkips } from "../../../model/pauses";
import { clipTimeOf } from "../../../model/skips";
import { isAutoOffer } from "../../../model/smart-trim-summary";
import { MIN_DURATION } from "../../../model/timeline";
import { cutItems, isItemCut, restoreItems } from "../../../model/word-cuts";
import type { Playhead } from "../../../hooks/use-playhead";
import type { DesignObject } from "../../design-object";
import type { VideoObject } from "../video-model";
import { offersFor, sentencesOf, textItems, type Offer } from "./text-items";
import { useHeard } from "./use-heard";

export interface Selection {
  videoId: string;
  from: number;
  to: number;
}

export interface TextEditOptions {
  designId: string;
  objects: readonly DesignObject[];
  playhead: Playhead;
  onSkip: (video: VideoObject, key?: string) => void;
  onUndo: () => void;
  /** Told what was done, to say it. */
  onDone: (what: "removed" | "restored" | "tooShort") => void;
}

/** The videos with sound, in the order they play, each with its text. */
function useSections(designId: string, objects: readonly DesignObject[]) {
  const videos = useMemo(
    () =>
      objects
        .filter(
          (object): object is VideoObject =>
            object.kind === "video" && object.hasAudio,
        )
        .sort((a, b) => a.start - b.start),
    [objects],
  );
  const { heard, listening } = useHeard(designId, videos);
  const sections = useMemo(
    () =>
      videos.flatMap((video) => {
        const [caption] = captionsOfVideo(objects, video.id);
        if (!caption) return [];
        const found = heard.get(video.mediaId);
        const items = textItems(caption.words, video, found);
        return [
          {
            video,
            captionId: caption.id,
            number: videos.indexOf(video) + 1,
            items,
            sentences: sentencesOf(items, video),
            offers: offersFor(items, video, found?.envelope),
            envelope: found?.envelope ?? null,
          },
        ];
      }),
    [videos, objects, heard],
  );
  return { videos, sections, listening };
}
export type Section = ReturnType<typeof useSections>["sections"][number];

export interface Listed {
  key: string;
  section: Section;
  offer: Offer;
}

/** Every offer of every video, with a name that stays while the words do. */
export const listOffers = (sections: readonly Section[]): Listed[] =>
  sections.flatMap((section) =>
    section.offers.map((offer) => ({
      key: `${section.video.id}:${offer.kind}:${section.items[offer.indices[0]!]!.start}`,
      section,
      offer,
    })),
  );

/** Only hesitation sounds that can be cut cleanly are sure enough to be ticked for the user. */
export const pickedByDefault = ({ offer }: Listed) => isAutoOffer(offer);

/** Picking words, cutting them and putting them back, and hearing a stretch. */
export function useTextEdit({
  designId,
  objects,
  playhead,
  onSkip,
  onUndo,
  onDone,
}: TextEditOptions) {
  const { videos, sections, listening } = useSections(designId, objects);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [done, setDone] = useState(0);
  const step = useRef(0);
  const stop = useRef<() => void>(() => {});

  // Sounds that are found after a word was picked move the places of the words after them.
  const shape = sections.map((section) => section.items.length).join();
  const [seen, setSeen] = useState(shape);
  if (seen !== shape) {
    setSeen(shape);
    setSelection(null);
  }

  const lengths = videos.reduce(
    (sum, video) => ({
      before:
        sum.before + composeSkips(video, { cuts: [], pauses: [] }).duration,
      after: sum.after + video.duration,
    }),
    { before: 0, after: 0 },
  );

  const picked = sections.find(
    (section) => section.video.id === selection?.videoId,
  );
  const chosen =
    picked && selection
      ? picked.sentences
          .flat()
          .filter((i) => i >= selection.from && i <= selection.to)
      : [];
  const allCut =
    chosen.length > 0 &&
    chosen.every((i) => isItemCut(picked!.items[i]!, picked!.video.skips));

  const seek = (section: Section, index: number) => {
    stop.current();
    playhead.pause();
    playhead.seek(clipTimeOf(section.video, section.items[index]!.start));
  };

  /** One tap picks a word, a second one reaches from it; a tap inside what is picked starts over there. */
  const pick = (section: Section, index: number) => {
    const videoId = section.video.id;
    const inside =
      selection?.videoId === videoId &&
      index >= selection.from &&
      index <= selection.to;
    if (inside && selection.from === selection.to) {
      setSelection(null);
      return;
    }
    if (selection?.videoId !== videoId || inside) {
      setSelection({ videoId, from: index, to: index });
    } else {
      setSelection({
        videoId,
        from: Math.min(selection.from, index),
        to: Math.max(selection.to, index),
      });
    }
    seek(section, index);
  };

  const pickSentence = (section: Section, indices: number[]) => {
    setSelection({
      videoId: section.video.id,
      from: indices[0]!,
      to: indices.at(-1)!,
    });
    seek(section, indices[0]!);
  };

  /** The sentences the picked words are in, from the first one's start to the last one's end. */
  const around = (picked?.sentences ?? []).filter((sentence) =>
    sentence.some((index) => chosen.includes(index)),
  );
  const wholeSentence =
    around.length > 0 && around.flat().length === chosen.length;
  const pickWhole = () => {
    if (picked && around.length > 0) pickSentence(picked, around.flat());
  };

  /** Puts changed videos in place as one step, unless that would leave next to nothing of one. */
  const put = (changed: VideoObject[], what: "removed" | "restored") => {
    if (changed.length === 0) return;
    if (changed.some((video) => video.duration < MIN_DURATION)) {
      onDone("tooShort");
      return;
    }
    stop.current();
    step.current += 1;
    const key = `text-edit-${crypto.randomUUID()}-${step.current}`;
    changed.forEach((video) => onSkip(video, key));
    setSelection(null);
    setDone((count) => count + 1);
    onDone(what);
  };

  const apply = () => {
    if (!picked || chosen.length === 0) return;
    const change = allCut ? restoreItems : cutItems;
    put(
      [change(picked.video, picked.items, chosen, picked.envelope)],
      allCut ? "restored" : "removed",
    );
  };

  const canKeepOnly = Boolean(
    picked &&
    chosen.length > 0 &&
    !allCut &&
    picked.sentences
      .flat()
      .some(
        (index) =>
          !chosen.includes(index) &&
          !isItemCut(picked.items[index]!, picked.video.skips),
      ),
  );

  /** Cuts everything in the picked video except the chosen words (one-tap highlight / short clip). */
  const keepOnly = () => {
    if (!picked || chosen.length === 0) return;
    const kept = new Set(chosen);
    const others = picked.sentences
      .flat()
      .filter(
        (index) =>
          !kept.has(index) &&
          !isItemCut(picked.items[index]!, picked.video.skips),
      );
    if (others.length === 0) return;
    put(
      [cutItems(picked.video, picked.items, others, picked.envelope)],
      "removed",
    );
  };

  /** Cuts the items of each video, all as one step. */
  const cutMany = (indices: ReadonlyMap<string, number[]>) =>
    put(
      sections.flatMap((section) => {
        const going = indices.get(section.video.id);
        if (!going?.length) return [];
        return [
          cutItems(section.video, section.items, going, section.envelope),
        ];
      }),
      "removed",
    );

  const undo = () => {
    stop.current();
    setSelection(null);
    setDone((count) => Math.max(0, count - 1));
    onUndo();
  };

  /** Plays from `from` in a video's file, and stops at `to` if one is given. Must run in the tap itself (iOS). */
  const play = (section: Section, from: number, to?: number) => {
    stop.current();
    playhead.pause();
    playhead.seek(clipTimeOf(section.video, from));
    if (to !== undefined) {
      const end = clipTimeOf(section.video, to);
      const unsubscribe = playhead.subscribe((time) => {
        if (time < end) return;
        stop.current();
        playhead.pause();
      });
      stop.current = () => {
        unsubscribe();
        stop.current = () => {};
      };
    }
    playhead.play();
  };

  const close = () => {
    stop.current();
    playhead.pause();
  };

  return {
    videos,
    sections,
    listening,
    lengths,
    selection,
    picked,
    chosen,
    allCut,
    canUndo: done > 0,
    pick,
    pickSentence,
    wholeSentence,
    pickWhole,
    clear: () => setSelection(null),
    apply,
    canKeepOnly,
    keepOnly,
    cutMany,
    undo,
    play,
    close,
  };
}
export type TextEdit = ReturnType<typeof useTextEdit>;
