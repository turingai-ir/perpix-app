import type { FC } from "react";
import { CircleQuestionMarkIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
import { LegalLink, supportMailto } from "@/features/legal";
import { useAppTranslate } from "@/shared/hooks";

export const GenerationRulesDialog: FC = () => {
  const { t } = useAppTranslate();

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            aria-label={t("pages.generation.rules.trigger")}
            size="icon"
            type="button"
            variant="ghost"
          />
        }
      >
        <CircleQuestionMarkIcon />
      </DialogTrigger>
      <DialogContent closeLabel={t("common.close")}>
        <DialogHeader>
          <DialogTitle>{t("pages.generation.rules.title")}</DialogTitle>
          <DialogDescription>
            {t("pages.generation.rules.description")}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-block text-subhead">
          <section>
            <h3 className="font-medium">
              {t("pages.generation.rules.prohibitedContent.title")}
            </h3>
            <p className="text-muted-foreground">
              {t("pages.generation.rules.prohibitedContent.description")}
            </p>
          </section>
          <section>
            <h3 className="font-medium">
              {t("pages.generation.rules.tokenProcessing.title")}
            </h3>
            <p className="text-muted-foreground">
              {t("pages.generation.rules.tokenProcessing.description")}
            </p>
          </section>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <LegalLink
              document="terms"
              className="font-medium text-primary underline underline-offset-4"
            >
              {t("pages.generation.rules.fullTerms")}
            </LegalLink>
            <a
              className="font-medium text-primary underline underline-offset-4"
              href={supportMailto(t("pages.legal.reportSubject"))}
            >
              {t("pages.legal.report")}
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
