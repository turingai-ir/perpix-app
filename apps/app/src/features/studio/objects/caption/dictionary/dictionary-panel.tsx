import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { Textarea } from "@perpix/ui/components/textarea";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../../components/responsive-panel";
import { parsePairs } from "./pairs";
import { useDictionary, useDictionaryActions } from "./use-dictionary";

interface DictionaryPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The user's own terms: how each is written, and the ways it is heard. Used for every new transcript. */
export function DictionaryPanel({ open, onOpenChange }: DictionaryPanelProps) {
  const { t } = useAppTranslate();
  const dictionary = useDictionary(open);
  const { save, remove, bulk } = useDictionaryActions();
  const [heard, setHeard] = useState("");
  const [preferred, setPreferred] = useState("");
  const [pasted, setPasted] = useState("");

  const add = async () => {
    try {
      await save.mutateAsync({
        preferred: preferred.trim(),
        variants: heard.trim() ? [heard.trim()] : [],
      });
      setHeard("");
      setPreferred("");
    } catch {
      toast.error(t("features.studio.caption.dictionary.saveFailed"));
    }
  };

  const pairs = parsePairs(pasted);
  const importPasted = async () => {
    try {
      await bulk.mutateAsync(pairs);
      setPasted("");
      toast.success(t("features.studio.caption.dictionary.saved"));
    } catch {
      toast.error(t("features.studio.caption.dictionary.saveFailed"));
    }
  };

  const terms = dictionary.data?.terms ?? [];

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("features.studio.caption.dictionary.title")}
      description={t("features.studio.caption.dictionary.hint")}
      closeLabel={t("features.studio.close")}
      footer={
        <form
          className="flex w-full flex-col gap-block"
          onSubmit={(event) => {
            event.preventDefault();
            void add();
          }}
        >
          <Input
            value={heard}
            onChange={(event) => setHeard(event.target.value)}
            placeholder={t("features.studio.caption.dictionary.heard")}
            aria-label={t("features.studio.caption.dictionary.heard")}
          />
          <Input
            value={preferred}
            onChange={(event) => setPreferred(event.target.value)}
            placeholder={t("features.studio.caption.dictionary.preferred")}
            aria-label={t("features.studio.caption.dictionary.preferred")}
          />
          <Button
            type="submit"
            variant="tinted"
            loading={save.isPending}
            disabled={preferred.trim() === ""}
          >
            {t("features.studio.caption.dictionary.add")}
          </Button>
        </form>
      }
    >
      <div className="flex flex-col gap-block">
        <Textarea
          value={pasted}
          onChange={(event) => setPasted(event.target.value)}
          placeholder={t("features.studio.caption.dictionary.pastePlaceholder")}
          aria-label={t("features.studio.caption.dictionary.paste")}
          rows={3}
        />
        <Button
          variant="outline"
          loading={bulk.isPending}
          disabled={pairs.length === 0}
          onClick={() => void importPasted()}
        >
          {t("features.studio.caption.dictionary.import", {
            count: pairs.length,
          })}
        </Button>
      </div>
      {terms.length === 0 ? (
        <Typography variant="subhead" tone="muted">
          {t("features.studio.caption.dictionary.empty")}
        </Typography>
      ) : (
        <ul className="flex flex-col gap-group" data-testid="dictionary-terms">
          {terms.map((term) => (
            <li
              key={term.uuid}
              className="flex items-center justify-between gap-group p-inset"
            >
              <span className="min-w-0 flex-1">
                <Typography
                  render={<span />}
                  variant="subhead"
                  weight="medium"
                  className="block"
                >
                  {term.preferred}
                </Typography>
                {term.variants.length > 0 ? (
                  <Typography
                    render={<span />}
                    variant="footnote"
                    tone="muted"
                    className="block"
                  >
                    {term.variants.join("، ")}
                  </Typography>
                ) : null}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={remove.isPending}
                onClick={() => remove.mutate(term.uuid)}
              >
                {t("features.studio.caption.dictionary.remove")}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </ResponsivePanel>
  );
}
