import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import type { CaptionWord } from "@perpix/caption-renderer";

import { useAppTranslate } from "@/shared/hooks";
import { speakersOf } from "./speakers";

interface SpeakerPickerProps {
  words: readonly CaptionWord[];
  /** The word being edited. */
  index: number;
  /** Called with who now says the word's whole turn. */
  onPick: (speaker: string) => void;
}

/** Shown when the caption has more than one speaker: who says the word being edited, to put right a wrong guess. */
export function SpeakerPicker({ words, index, onPick }: SpeakerPickerProps) {
  const { t } = useAppTranslate();
  const speakers = speakersOf(words);
  const current = words[index]?.speaker;
  if (speakers.length < 2 || current === undefined) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <Typography variant="footnote" weight="medium" tone="muted">
        {t("features.studio.caption.speakerOfWord")}
      </Typography>
      <ToggleGroup
        aria-label={t("features.studio.caption.speakerOfWord")}
        className="w-full"
        value={[current]}
        onValueChange={(value) => {
          // A toggle can be pressed off; a word always has a speaker, so that is ignored.
          const next = value[0];
          if (next) onPick(next);
        }}
      >
        {speakers.map((speaker) => (
          <ToggleGroupItem key={speaker} value={speaker} className="flex-1">
            {t("features.studio.caption.speakersSection.speaker", {
              number: speaker,
            })}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
