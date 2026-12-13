import { Button } from "@perpix/ui/components/button";
import { ButtonGroup } from "@perpix/ui/components/button-group";
import { Typography } from "@perpix/ui/components/typography";
import type { CaptionTemplate, CaptionWord } from "@perpix/caption-renderer";

import type { CaptionHighlight } from "../caption-model";

import { useAppTranslate } from "@/shared/hooks";
import { SwitchRow } from "../style-panel/switch-row";
import { HIGHLIGHT_DENSITIES } from "./highlights";
import { useSmartHighlight } from "./use-smart-highlight";

interface SmartHighlightSectionProps {
  object: {
    words: readonly CaptionWord[];
    template: CaptionTemplate;
    highlight?: CaptionHighlight;
  };
  onChange: (
    patch: Partial<{
      words: CaptionWord[];
      template: CaptionTemplate;
      highlight: CaptionHighlight;
    }>,
  ) => void;
}

/**
 * One card with one job: pick how much, press the button, see what happened. After a run it says how many words
 * were highlighted and offers to take it back for as long as the words are as the run left them.
 */
export function SmartHighlightSection({
  object,
  onChange,
}: SmartHighlightSectionProps) {
  const { t } = useAppTranslate();
  const highlight = useSmartHighlight(object, onChange);

  return (
    <section
      aria-label={t("features.studio.caption.highlight.title")}
      className="flex flex-col gap-block rounded-card glass-flat p-inset"
    >
      <div>
        <h3 className="text-subhead font-medium">
          {t("features.studio.caption.highlight.title")}
        </h3>
        <Typography
          render={<p />}
          variant="footnote"
          tone="muted"
          className="mt-1"
        >
          {t("features.studio.caption.highlight.hint")}
        </Typography>
      </div>
      <div className="flex items-center justify-between gap-group">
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
      <div className="-m-inset my-0">
        <SwitchRow
          label={t("features.studio.caption.highlight.autoEmoji")}
          hint={t("features.studio.caption.highlight.autoEmojiHint")}
          checked={highlight.withEmojis}
          disabled={highlight.working}
          onCheckedChange={highlight.setWithEmojis}
        />
      </div>
      <Button
        variant="tinted"
        className="w-full"
        loading={highlight.working}
        disabled={object.words.length === 0}
        onClick={() => void highlight.run()}
      >
        {t(
          highlight.count > 0
            ? "features.studio.caption.highlight.runAgain"
            : "features.studio.caption.highlight.run",
        )}
      </Button>
      {highlight.count > 0 || highlight.canUndo ? (
        <output className="flex items-center justify-between gap-group">
          <Typography render={<span />} variant="footnote" tone="muted">
            {t("features.studio.caption.highlight.done", {
              count: highlight.count,
            })}
          </Typography>
          {highlight.canUndo ? (
            <Button variant="ghost" size="sm" onClick={highlight.undo}>
              {t("features.studio.caption.highlight.undo")}
            </Button>
          ) : null}
        </output>
      ) : null}
    </section>
  );
}
