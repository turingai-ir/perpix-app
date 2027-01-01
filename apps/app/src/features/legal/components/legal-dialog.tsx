import type { FC, ReactElement, ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@perpix/ui/components/dialog";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";

import { LEGAL_SECTIONS, type LegalDocument } from "../model/documents";
import { SUPPORT_EMAIL } from "../model/support";

interface LegalDialogProps {
  document: LegalDocument;
  trigger: ReactElement;
  children: ReactNode;
}

/** The whole document inside the app: the stores do not accept a link to a website in its place. */
export const LegalDialog: FC<LegalDialogProps> = ({
  document,
  trigger,
  children,
}) => {
  const { t } = useAppTranslate();
  const key = `pages.legal.${document}`;

  return (
    <Dialog>
      <DialogTrigger render={trigger}>{children}</DialogTrigger>
      <DialogContent closeLabel={t("common.close")}>
        <DialogHeader>
          <DialogTitle>{t(`${key}.title`)}</DialogTitle>
          <DialogDescription>{t(`${key}.updated`)}</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 text-start">
          {LEGAL_SECTIONS.map((id) => (
            <section key={id} className="space-y-2">
              <Typography variant="headline" render={<h3 />}>
                {t(`${key}.sections.${id}.title`)}
              </Typography>
              <Typography
                variant="subhead"
                tone="muted"
                className="whitespace-pre-line"
              >
                {t(`${key}.sections.${id}.body`, { email: SUPPORT_EMAIL })}
              </Typography>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
