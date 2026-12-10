import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../../components/responsive-panel";
import type { TermSuggestion } from "./dictionary";
import { useDictionaryActions } from "./use-dictionary";

interface SuggestionsPanelProps {
  suggestions: readonly TermSuggestion[];
  onClose: () => void;
}

/** After an edit: the corrections that look like terms, to keep so no video needs them corrected again. */
export function SuggestionsPanel({
  suggestions,
  onClose,
}: SuggestionsPanelProps) {
  const { t } = useAppTranslate();
  const { save } = useDictionaryActions();
  const [skipped, setSkipped] = useState<ReadonlySet<number>>(new Set());

  const toggle = (index: number) =>
    setSkipped((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  const keep = async () => {
    const chosen = suggestions.filter((_, index) => !skipped.has(index));
    try {
      await Promise.all(
        chosen.map((item) =>
          save.mutateAsync({
            preferred: item.preferred,
            variants: [item.heard],
          }),
        ),
      );
      toast.success(t("features.studio.caption.dictionary.saved"));
      onClose();
    } catch {
      toast.error(t("features.studio.caption.dictionary.saveFailed"));
    }
  };

  const chosenCount = suggestions.length - skipped.size;

  return (
    <ResponsivePanel
      open={suggestions.length > 0}
      onOpenChange={(open) => !open && onClose()}
      title={t("features.studio.caption.dictionary.suggestTitle")}
      description={t("features.studio.caption.dictionary.suggestHint")}
      closeLabel={t("features.studio.close")}
      footer={
        <div className="flex w-full flex-col gap-block">
          <Button
            variant="tinted"
            loading={save.isPending}
            disabled={chosenCount === 0}
            onClick={() => void keep()}
          >
            {t("features.studio.caption.dictionary.keep")}
          </Button>
          <Button variant="ghost" onClick={onClose}>
            {t("features.studio.caption.dictionary.skip")}
          </Button>
        </div>
      }
    >
      <ul className="flex flex-col gap-group">
        {suggestions.map((item, index) => (
          <li key={`${item.heard}→${item.preferred}`}>
            <label className="flex cursor-pointer items-center gap-group p-inset">
              <Checkbox
                checked={!skipped.has(index)}
                onCheckedChange={() => toggle(index)}
              />
              <Typography render={<span />} variant="subhead">
                {item.heard}
              </Typography>
              <Typography render={<span />} variant="subhead" tone="muted">
                →
              </Typography>
              <Typography render={<span />} variant="subhead" weight="medium">
                {item.preferred}
              </Typography>
            </label>
          </li>
        ))}
      </ul>
    </ResponsivePanel>
  );
}
