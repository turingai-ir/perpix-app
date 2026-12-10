import { useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Button } from "@perpix/ui/components/button";
import { Textarea } from "@perpix/ui/components/textarea";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "../quota/quota-format";
import { parsePairs } from "./pairs";
import { useDictionaryActions } from "./use-dictionary";

/** For the few who have a list already: many terms at once, kept out of the way so the one-term form is what is seen. */
export function BulkImport() {
  const { t } = useAppTranslate();
  const { bulk } = useDictionaryActions();
  const [pasted, setPasted] = useState("");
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

  return (
    <Accordion variant="plain">
      <AccordionItem value="bulk">
        <AccordionTrigger className="px-1 py-2 text-footnote text-muted-foreground">
          {t("features.studio.caption.dictionary.bulkTitle")}
        </AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-group pb-2">
            <Typography variant="footnote" tone="muted">
              {t("features.studio.caption.dictionary.bulkHelp")}
            </Typography>
            <Textarea
              value={pasted}
              onChange={(event) => setPasted(event.target.value)}
              placeholder={t(
                "features.studio.caption.dictionary.pastePlaceholder",
              )}
              aria-label={t("features.studio.caption.dictionary.bulkTitle")}
              rows={4}
            />
            <Button
              variant="tinted"
              loading={bulk.isPending}
              disabled={pairs.length === 0}
              onClick={() => void importPasted()}
            >
              {pairs.length > 0
                ? t("features.studio.caption.dictionary.import", {
                    count: formatCount(pairs.length),
                  })
                : t("features.studio.caption.dictionary.bulkAdd")}
            </Button>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
