import type { FC } from "react";

import { buttonVariants } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { LegalLink, SUPPORT_EMAIL, supportMailto } from "@/features/legal";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { ToolPicker } from "../connect/tool-picker";
import { ModelsPanel } from "../models/models-panel";
import { DevelopersFaq } from "./developers-faq";
import { LandingHeader } from "./landing-header";
import { MemberLink } from "./member-link";
import { SetupPreview } from "./setup-preview";
import { TrustPoints } from "./trust-points";

export const PublicApiLandingPage: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip text-foreground">
      <LandingHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 sm:py-14">
        <section className="flex max-w-3xl flex-col gap-5">
          <Typography
            variant="large-title"
            weight="bold"
            className="text-balance"
            render={<h1 />}
          >
            {t("pages.developers.public.heroTitle")}
          </Typography>
          <Typography variant="body" tone="muted" className="text-pretty">
            {t("pages.developers.public.heroDescription")}
          </Typography>
          <div className="flex flex-wrap gap-3">
            <MemberLink size="lg" />
            <a
              href="#models"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              {t("pages.developers.public.secondaryCta")}
            </a>
          </div>
        </section>

        <section
          id="connect"
          className="grid scroll-mt-24 grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start"
        >
          <ToolPicker />
          <SetupPreview />
        </section>

        <TrustPoints />

        <section id="models" className="scroll-mt-24">
          <ModelsPanel />
        </section>

        <div id="faq" className="scroll-mt-24">
          <DevelopersFaq />
        </div>

        <Card
          variant="flat"
          padding="lg"
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div className="flex flex-col gap-1">
            <Typography variant="title-3" weight="semibold" render={<h2 />}>
              {t("pages.developers.public.footerTitle")}
            </Typography>
            <Typography variant="subhead" tone="muted">
              {t("pages.developers.public.footerDescription")}
            </Typography>
          </div>
          <MemberLink />
        </Card>
      </main>
      <footer className="border-t border-border/60 px-4 py-6 sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-footnote text-muted-foreground">
          <LegalLink
            document="terms"
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            {t("pages.legal.settings.terms")}
          </LegalLink>
          <LegalLink
            document="privacy"
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            {t("pages.legal.settings.privacy")}
          </LegalLink>
          <a
            href={supportMailto()}
            className="underline-offset-4 hover:text-foreground hover:underline"
          >
            <bdi dir="ltr">{SUPPORT_EMAIL}</bdi>
          </a>
        </div>
      </footer>
    </div>
  );
};
