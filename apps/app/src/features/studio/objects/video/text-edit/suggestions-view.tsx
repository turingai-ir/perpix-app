import { useId } from "react";
import { PlayIcon } from "@animateicons/react/lucide";

import { textDirection } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import type { SuggestionKind } from "../../../model/speech-suggestions";
import type { Listed, TextEdit } from "./use-text-edit";

/** Retakes and fillers save the most time on mobile talking-head videos, so they appear first. */
const REVIEW_ORDER: readonly SuggestionKind[] = [
  "retake",
  "filler",
  "repeat",
  "sound",
  "maybe",
];

/** How many words of the sentence are shown on each side of what would go. */
const AROUND = 4;
/** How much is played on each side of it, in seconds. */
const HEAR = 1;

function Row({
  listed,
  checked,
  onCheck,
  onPlay,
}: {
  listed: Listed;
  checked: boolean;
  onCheck: (checked: boolean) => void;
  onPlay: () => void;
}) {
  const { t } = useAppTranslate();
  const id = useId();
  const { section, offer } = listed;
  const first = offer.indices[0]!;
  const last = offer.indices.at(-1)!;
  const words = (from: number, to: number) =>
    section.items
      .slice(Math.max(0, from), Math.max(0, to))
      .map((item) => item.text)
      .join(" ");
  const before = words(first - AROUND, first);
  const going = words(first, last + 1) || t("features.studio.textEdit.sound");
  const after = words(last + 1, last + 1 + AROUND);

  return (
    <li className="flex items-center gap-2">
      <label
        htmlFor={id}
        className="flex min-h-touch min-w-0 flex-1 cursor-pointer items-center gap-3"
      >
        <Checkbox id={id} checked={checked} onCheckedChange={onCheck} />
        <span className="min-w-0 flex-1">
          <span
            dir={textDirection(`${before} ${going} ${after}`)}
            className="block text-body"
          >
            <span className="text-muted-foreground">{before} </span>
            <mark className="rounded-sm bg-primary/15 px-1 font-semibold text-foreground">
              {going}
            </mark>
            <span className="text-muted-foreground"> {after}</span>
          </span>
          {offer.unclean ? (
            <span className="block text-footnote text-warning">
              {t("features.studio.textEdit.unclean")}
            </span>
          ) : null}
        </span>
      </label>
      <Button
        size="icon"
        variant="ghost"
        aria-label={t("features.studio.textEdit.playAround")}
        onClick={onPlay}
      >
        <PlayIcon aria-hidden />
      </Button>
    </li>
  );
}

export function SuggestionsView({
  offers,
  isPicked,
  onPick,
  edit,
}: {
  offers: readonly Listed[];
  isPicked: (listed: Listed) => boolean;
  onPick: (keys: string[], picked: boolean) => void;
  edit: TextEdit;
}) {
  const { t } = useAppTranslate();
  const groupId = useId();
  const hear = ({ section, offer }: Listed) => {
    const from = section.items[offer.indices[0]!]!.start;
    const to = section.items[offer.indices.at(-1)!]!.end;
    edit.play(section, Math.max(0, from - HEAR), to + HEAR);
  };

  if (offers.length === 0) {
    return (
      <Typography variant="body">
        {t("features.studio.textEdit.nothing")}
      </Typography>
    );
  }
  return (
    <div className="flex flex-col gap-block">
      {REVIEW_ORDER.map((kind) => {
        const group = offers.filter(({ offer }) => offer.kind === kind);
        if (group.length === 0) return null;
        const count = group.filter(isPicked).length;
        const id = `${groupId}-${kind}`;
        return (
          <section key={kind} aria-labelledby={`${id}-name`}>
            <label
              htmlFor={id}
              className="flex min-h-touch cursor-pointer items-center gap-3"
            >
              <Checkbox
                id={id}
                checked={count === group.length}
                indeterminate={count > 0 && count < group.length}
                onCheckedChange={(checked) =>
                  onPick(
                    group.map((listed) => listed.key),
                    checked,
                  )
                }
              />
              <Typography
                id={`${id}-name`}
                variant="headline"
                weight="semibold"
              >
                {t(`features.studio.textEdit.groups.${kind}`)} (
                {formatCount(group.length)})
              </Typography>
            </label>
            <ul className="flex flex-col">
              {group.map((listed) => (
                <Row
                  key={listed.key}
                  listed={listed}
                  checked={isPicked(listed)}
                  onCheck={(checked) => onPick([listed.key], checked)}
                  onPlay={() => hear(listed)}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
