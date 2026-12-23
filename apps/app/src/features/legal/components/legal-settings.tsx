import type { FC } from "react";

import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";

import { SUPPORT_EMAIL, supportMailto } from "../model/support";
import { LegalLink } from "./legal-link";

const ROW_CLASS =
  "focus-ring flex min-h-touch w-full items-center rounded-control px-3 py-2 text-start text-subhead font-semibold text-foreground transition-colors duration-(--duration-press) hover:bg-muted/60 motion-reduce:transition-none";

/** Privacy, terms and the ways to reach support or report content, as both Android stores require. */
export const LegalSettings: FC = () => {
  const { t } = useAppTranslate();

  return (
    <Card render={<section aria-labelledby="legal-title" />} padding="lg">
      <Typography variant="title-3" render={<h2 id="legal-title" />}>
        {t("pages.legal.settings.title")}
      </Typography>
      <div className="flex flex-col">
        <LegalLink document="privacy" className={ROW_CLASS}>
          {t("pages.legal.settings.privacy")}
        </LegalLink>
        <LegalLink document="terms" className={ROW_CLASS}>
          {t("pages.legal.settings.terms")}
        </LegalLink>
        <a
          href={supportMailto(t("pages.legal.reportSubject"))}
          className={ROW_CLASS}
        >
          {t("pages.legal.report")}
        </a>
        <a href={supportMailto()} className={ROW_CLASS}>
          <span className="flex-1">{t("pages.legal.settings.support")}</span>
          <bdi dir="ltr" className="font-normal text-muted-foreground">
            {SUPPORT_EMAIL}
          </bdi>
        </a>
      </div>
    </Card>
  );
};
