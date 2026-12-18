import { Button } from "@perpix/ui/components/button";
import { ButtonGroup } from "@perpix/ui/components/button-group";
import { Typography } from "@perpix/ui/components/typography";
import type { CaptionWord } from "@perpix/caption-renderer";

import type { CaptionHighlight } from "../caption-model";

import { useAppTranslate } from "@/shared/hooks";
import { SwitchRow } from "../style-panel/switch-row";
import { HIGHLIGHT_DENSITIES } from "./highlights";
import { useSmartHighlight } from "./use-smart-highlight";

interface SmartHighlightSectionProps {
  object: {
    words: readonly CaptionWord[];
    highlight?: CaptionHighlight;
  };
  onChange: (patch: { highlight: CaptionHighlight }) => void;
}

/** One card: the switch, and under it, while it is on, how much to highlight and whether with emojis. */
export function SmartHighlightSection({
  object,
  onChange,
}: SmartHighlightSectionProps) {
  const { t } = useAppTranslate();
  const highlight = useSmartHighlight(object, onChange);

  return (
    <section
      aria-label={t("features.studio.caption.highlight.title")}
      className="flex flex-col divide-y divide-border/50 rounded-card glass-flat"
    >
      <SwitchRow
        label={t("features.studio.caption.highlight.title")}
        hint={t("features.studio.caption.highlight.hint")}
        checked={highlight.on}
        disabled={object.words.length === 0}
        onCheckedChange={highlight.setOn}
      />
      {highlight.on ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-group p-inset">
            <span className="text-subhead">
              {t("features.studio.caption.highlight.amount")}
            </span>
            <ButtonGroup
              variant="outline"
              className="w-48"
              aria-label={t("features.studio.caption.highlight.amount")}
            >
              {HIGHLIGHT_DENSITIES.map((density) => (
                <Button
                  key={density}
                  size="sm"
                  className="flex-1"
                  variant={highlight.density === density ? "tinted" : "plain"}
                  aria-pressed={highlight.density === density}
                  disabled={highlight.working}
                  onClick={() => highlight.setDensity(density)}
                >
                  {t(`features.studio.caption.highlight.densities.${density}`)}
                </Button>
              ))}
            </ButtonGroup>
          </div>
          <SwitchRow
            label={t("features.studio.caption.highlight.autoEmoji")}
            hint={t("features.studio.caption.highlight.autoEmojiHint")}
            checked={highlight.withEmojis}
            onCheckedChange={highlight.setWithEmojis}
          />
          <output className="px-inset pb-inset">
            <Typography render={<span />} variant="footnote" tone="muted">
              {highlight.working
                ? t("features.studio.caption.highlight.working")
                : t("features.studio.caption.highlight.done", {
                    count: highlight.count,
                  })}
            </Typography>
          </output>
        </>
      ) : null}
    </section>
  );
}
