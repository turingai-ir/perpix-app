import { ArrowLeftIcon, TrashIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "../quota/quota-format";
import type { DictionaryTerm } from "./dictionary";
import { useDictionaryActions } from "./use-dictionary";

interface TermListProps {
  terms: readonly DictionaryTerm[];
  limit: number;
}

/** What the user has taught so far, each as "what it writes wrongly → how it is written", with a way to take it out. */
export function TermList({ terms, limit }: TermListProps) {
  const { t } = useAppTranslate();
  const { remove } = useDictionaryActions();

  return (
    <section className="flex flex-col gap-group">
      <div className="flex items-baseline justify-between gap-group">
        <Typography variant="headline">
          {t("features.studio.caption.dictionary.listTitle")}
        </Typography>
        <Typography variant="footnote" tone="muted">
          {t("features.studio.caption.dictionary.listCount", {
            count: formatCount(terms.length),
            limit: formatCount(limit),
          })}
        </Typography>
      </div>
      {terms.length === 0 ? (
        <Typography
          variant="subhead"
          tone="muted"
          className="rounded-card bg-muted/50 p-inset text-balance"
        >
          {t("features.studio.caption.dictionary.empty")}
        </Typography>
      ) : (
        <ul
          className="divide-y divide-border/50 overflow-hidden rounded-card border border-border/50"
          data-testid="dictionary-terms"
        >
          {terms.map((term) => (
            <li
              key={term.uuid}
              className="flex items-center gap-group py-2 ps-inset pe-2"
            >
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
                {term.variants.length > 0 ? (
                  <>
                    <Typography
                      render={<span />}
                      variant="subhead"
                      tone="muted"
                    >
                      {term.variants.join("، ")}
                    </Typography>
                    <ArrowLeftIcon
                      className="size-3.5 text-muted-foreground ltr:rotate-180"
                      aria-hidden
                    />
                  </>
                ) : null}
                <Typography render={<span />} variant="subhead" weight="medium">
                  {term.preferred}
                </Typography>
              </span>
              <Button
                variant="plain"
                size="icon"
                className="text-destructive"
                disabled={remove.isPending}
                aria-label={t("features.studio.caption.dictionary.removeTerm", {
                  term: term.preferred,
                })}
                onClick={() => remove.mutate(term.uuid)}
              >
                <TrashIcon aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
