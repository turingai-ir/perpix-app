import type { FC } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const FAQ_KEYS = [
  "privacy",
  "pricing",
  "errors",
  "iranAccess",
  "controls",
] as const;

export const DevelopersFaq: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <section
      aria-labelledby="developers-faq-heading"
      className="flex flex-col gap-3"
    >
      <div className="flex flex-col gap-1">
        <Typography
          id="developers-faq-heading"
          variant="title-3"
          weight="semibold"
        >
          {t("pages.developers.faq.title")}
        </Typography>
        <Typography variant="subhead" tone="muted">
          {t("pages.developers.faq.subtitle")}
        </Typography>
      </div>
      <Card variant="flat" padding="none" className="overflow-hidden">
        <Accordion variant="plain">
          {FAQ_KEYS.map((key) => (
            <AccordionItem key={key} value={key}>
              <AccordionTrigger>
                {t(`pages.developers.faq.items.${key}.q`)}
              </AccordionTrigger>
              <AccordionContent>
                <Typography
                  variant="footnote"
                  tone="muted"
                  className="leading-relaxed"
                >
                  {t(`pages.developers.faq.items.${key}.a`)}
                </Typography>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>
    </section>
  );
};
