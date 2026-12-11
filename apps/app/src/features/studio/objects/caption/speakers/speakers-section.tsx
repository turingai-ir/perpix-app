import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import type { CaptionTemplate, CaptionWord } from "@perpix/caption-renderer";

import { useAppTranslate } from "@/shared/hooks";
import {
  SPEAKER_COLORS,
  speakerColor,
  speakersOf,
  withSpeakerColor,
} from "./speakers";

interface SpeakersSectionProps {
  object: { words: readonly CaptionWord[]; template: CaptionTemplate };
  onChange: (patch: { template: CaptionTemplate }) => void;
}

/** Shown only when the caption has more than one speaker: one row for each, to pick the colour their words get. */
export function SpeakersSection({ object, onChange }: SpeakersSectionProps) {
  const { t } = useAppTranslate();
  const speakers = speakersOf(object.words);
  if (speakers.length < 2) return null;

  return (
    <section
      aria-label={t("features.studio.caption.speakersSection.title")}
      className="flex flex-col gap-block rounded-card border border-border/50 bg-muted/40 p-inset"
    >
      <div>
        <h3 className="text-subhead font-medium">
          {t("features.studio.caption.speakersSection.title")}
        </h3>
        <Typography
          render={<p />}
          variant="footnote"
          tone="muted"
          className="mt-1"
        >
          {t("features.studio.caption.speakersSection.hint")}
        </Typography>
      </div>
      {speakers.map((speaker) => (
        <div
          key={speaker}
          className="flex items-center justify-between gap-group"
        >
          <span className="text-subhead">
            {t("features.studio.caption.speakersSection.speaker", {
              number: speaker,
            })}
          </span>
          <div className="flex gap-1.5">
            {SPEAKER_COLORS.map((color, index) => {
              const chosen = speakerColor(object.template, speaker) === color;
              return (
                <Button
                  key={color}
                  size="icon-sm"
                  variant={chosen ? "tinted" : "subtle"}
                  aria-pressed={chosen}
                  aria-label={t(
                    "features.studio.caption.speakersSection.colorOf",
                    {
                      number: speaker,
                      index: index + 1,
                    },
                  )}
                  onClick={() =>
                    onChange({
                      template: withSpeakerColor(
                        object.template,
                        speaker,
                        color,
                      ),
                    })
                  }
                >
                  <span
                    className="size-5 rounded-full border border-foreground/20"
                    style={{ backgroundColor: color }}
                    aria-hidden
                  />
                </Button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
