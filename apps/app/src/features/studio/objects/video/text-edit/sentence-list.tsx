import {
  memo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
} from "react";

import { textDirection } from "@perpix/caption-renderer";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { clipTimeOf } from "../../../model/skips";
import { formatTime } from "../../../model/timeline";
import { isItemCut, type TextItem } from "../../../model/word-cuts";
import type { Section, TextEdit } from "./use-text-edit";

/** A word reads as text; its height of touch comes from the height of its line. */
function TextButton({
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex min-h-touch-lg min-w-7 cursor-pointer items-center justify-center rounded-control px-1 align-middle focus-ring",
        className,
      )}
      {...props}
    />
  );
}

interface WordProps {
  item: TextItem;
  id: string;
  selected: boolean;
  cut: boolean;
  suggested: boolean;
  tabbable: boolean;
}

const Word = memo(function Word({
  item,
  id,
  selected,
  cut,
  suggested,
  tabbable,
}: WordProps) {
  const { t } = useAppTranslate();
  return (
    <TextButton
      data-roving={id}
      tabIndex={tabbable ? 0 : -1}
      aria-pressed={selected}
      className={cn(
        "text-body aria-pressed:bg-primary/15 aria-pressed:font-semibold",
        cut && "text-muted-foreground line-through",
        suggested &&
          !cut &&
          "underline decoration-warning decoration-dotted decoration-2 underline-offset-8",
      )}
    >
      {item.text ? (
        <bdi>{item.text}</bdi>
      ) : (
        <span className="rounded-full border border-foreground/20 px-2 text-caption">
          {t("features.studio.textEdit.sound")}
        </span>
      )}
      {cut ? (
        <span className="sr-only">{t("features.studio.textEdit.cutMark")}</span>
      ) : null}
      {suggested && !cut ? (
        <span className="sr-only">
          {t("features.studio.textEdit.suggestedMark")}
        </span>
      ) : null}
    </TextButton>
  );
});

const PAUSE = 0.6;

interface ListProps {
  section: Section;
  edit: TextEdit;
}

/**
 * A video's words as paragraphs. The whole list is one tab stop: the arrow keys move from word to word, along the
 * text's direction, and up and down from sentence to sentence.
 */
export function SentenceList({ section, edit }: ListProps) {
  const { t } = useAppTranslate();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(`${section.sentences[0]?.[0]}`);
  const { video, items } = section;
  const { selection } = edit;
  const suggested = new Set(section.offers.flatMap((offer) => offer.indices));
  const isSelected = (index: number) =>
    selection?.videoId === video.id &&
    index >= selection.from &&
    index <= selection.to;

  const click = (target: HTMLElement) => {
    const id = target.closest<HTMLElement>("[data-roving]")?.dataset.roving;
    if (id === undefined) return;
    setActive(id);
    if (id.startsWith("s")) {
      edit.pickSentence(section, section.sentences[Number(id.slice(1))]!);
    } else {
      edit.pick(section, Number(id));
    }
  };

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const nodes = [
      ...(root.current?.querySelectorAll<HTMLElement>("[data-roving]") ?? []),
    ];
    const at = nodes.indexOf(event.target as HTMLElement);
    if (at < 0) return;
    const rtl =
      (event.target as HTMLElement).closest<HTMLElement>("[dir]")?.dir !==
      "ltr";
    const sentence = (from: number, step: number) => {
      for (let i = from + step; i >= 0 && i < nodes.length; i += step) {
        if (nodes[i]!.dataset.roving!.startsWith("s")) return i;
      }
      return from;
    };
    const next = {
      ArrowLeft: at + (rtl ? 1 : -1),
      ArrowRight: at + (rtl ? -1 : 1),
      ArrowDown: sentence(at, 1),
      ArrowUp: sentence(at, -1),
      Home: 0,
      End: nodes.length - 1,
    }[event.key];
    const node = next === undefined ? undefined : nodes[next];
    if (!node) return;
    event.preventDefault();
    setActive(node.dataset.roving!);
    node.focus();
  };

  return (
    // The buttons inside are the controls; this only listens for them.
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <div
      ref={root}
      role="group"
      aria-label={t("features.studio.textEdit.list")}
      className="flex flex-col gap-group"
      onClick={(event) => click(event.target as HTMLElement)}
      onKeyDown={move}
    >
      {section.sentences.map((indices, sentence) => {
        const first = items[indices[0]!]!;
        const time = formatTime(clipTimeOf(video, first.start));
        const text = indices.map((i) => items[i]!.text).join(" ");
        return (
          <p
            key={indices[0]}
            dir={textDirection(text)}
            className="[contain-intrinsic-size:auto_6rem] [content-visibility:auto]"
          >
            <TextButton
              data-roving={`s${sentence}`}
              tabIndex={active === `s${sentence}` ? 0 : -1}
              aria-label={t("features.studio.textEdit.selectSentence", {
                time,
              })}
              className="me-1 text-caption text-muted-foreground tabular-nums"
            >
              <bdi>{time}</bdi>
            </TextButton>
            {indices.map((index, place) => {
              const item = items[index]!;
              const before = items[indices[place - 1] ?? -1];
              return (
                <span key={`${item.start}-${item.text}`}>
                  {before && item.start - before.end >= PAUSE ? (
                    <span aria-hidden className="text-muted-foreground">
                      ⋯{" "}
                    </span>
                  ) : null}
                  <Word
                    item={item}
                    id={`${index}`}
                    selected={isSelected(index)}
                    cut={isItemCut(item, video.skips)}
                    suggested={suggested.has(index)}
                    tabbable={active === `${index}`}
                  />{" "}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}
