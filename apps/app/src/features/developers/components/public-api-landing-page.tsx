import { useCallback, useState, type FC } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowUpLeftIcon,
  CpuIcon,
  KeyIcon,
  TerminalIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { getLoginPath, useAuthStatus } from "@/features/auth";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { DevelopersFaq } from "./developers-faq";
import { ModelsPanel } from "./models-panel";
import { QuickstartPanel } from "./quickstart-panel";

const TOOL_BADGES = [
  "Claude Code",
  "Codex CLI",
  "Cursor / Cline",
  "OpenAI SDK",
  "Anthropic SDK",
] as const;

export const PublicApiLandingPage: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const navigate = useNavigate();
  const isAuthenticated = useAuthStatus() === "authenticated";
  const [selectedModel, setSelectedModel] = useState<string | undefined>();

  const connectPath = isAuthenticated
    ? APP_ROUTES_KEY.developers.connect.root.path
    : getLoginPath(APP_ROUTES_KEY.developers.connect.root.path);
  const usagePath = isAuthenticated
    ? APP_ROUTES_KEY.developers.usage.path
    : getLoginPath(APP_ROUTES_KEY.developers.usage.path);

  const handleSelectModel = useCallback((modelName: string) => {
    setSelectedModel(modelName);
    document
      .getElementById("quickstart")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip text-foreground">
      <header className="sticky top-0 z-20 border-b glass border-glass-edge-light">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            to={APP_ROUTES_KEY.app.path}
            className="flex min-h-touch items-center gap-2.5 rounded-control focus-ring"
          >
            <img
              src="/android-chrome-192x192.png"
              alt=""
              aria-hidden="true"
              className="size-8 rounded-control object-cover"
            />
            <span className="text-headline font-semibold">
              {t("pages.developers.public.brand")}
            </span>
          </Link>

          <nav
            aria-label={t("pages.developers.public.navLabel")}
            className="hidden items-center gap-5 text-subhead text-muted-foreground md:flex"
          >
            <a
              href="#quickstart"
              className="transition-colors hover:text-foreground"
            >
              {t("pages.developers.tabs.quickstart")}
            </a>
            <a
              href="#models"
              className="transition-colors hover:text-foreground"
            >
              {t("pages.developers.tabs.models")}
            </a>
            <a href="#faq" className="transition-colors hover:text-foreground">
              {t("pages.developers.faq.title")}
            </a>
          </nav>

          <Button variant="brand" size="sm" render={<Link to={connectPath} />}>
            <KeyIcon aria-hidden="true" className="size-4" />
            <span>
              {isAuthenticated
                ? t("pages.developers.public.openDashboard")
                : t("pages.developers.public.primaryCta")}
            </span>
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:gap-12 sm:px-6 sm:py-14">
        <section className="flex flex-col items-start gap-5">
          <Badge variant="tinted" size="sm" className="gap-1.5">
            <TerminalIcon aria-hidden="true" className="size-3.5" />
            <span>{t("pages.developers.public.eyebrow")}</span>
          </Badge>

          <div className="flex max-w-3xl flex-col gap-3">
            <Typography
              variant="large-title"
              weight="bold"
              className="text-balance"
            >
              {t("pages.developers.public.heroTitle")}
            </Typography>
            <Typography
              variant="body"
              tone="muted"
              className="max-w-2xl leading-relaxed text-pretty"
            >
              {t("pages.developers.public.heroDescription")}
            </Typography>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="brand"
              size="lg"
              render={<Link to={connectPath} />}
            >
              <KeyIcon aria-hidden="true" className="size-4" />
              <span>
                {isAuthenticated
                  ? t("pages.developers.public.openDashboard")
                  : t("pages.developers.public.primaryCta")}
              </span>
            </Button>
            <a
              href="#models"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              <CpuIcon aria-hidden="true" className="size-4" />
              <span>{t("pages.developers.public.secondaryCta")}</span>
            </a>
          </div>

          <div className="flex flex-wrap gap-2">
            {TOOL_BADGES.map((tool) => (
              <Badge key={tool} variant="outline" size="sm">
                <bdi dir="ltr">{tool}</bdi>
              </Badge>
            ))}
          </div>
        </section>

        <section id="quickstart" className="scroll-mt-24">
          <QuickstartPanel
            selectedModel={selectedModel}
            hasActiveKeys={false}
            hasAnyRequest={false}
            modelsHref="#models"
            usageHref={usagePath}
            onCreateKey={() => void navigate(connectPath)}
          />
        </section>

        <section id="models" className="scroll-mt-24">
          <ModelsPanel onSelectModel={handleSelectModel} />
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
            <Typography variant="title-3" weight="semibold">
              {t("pages.developers.public.footerTitle")}
            </Typography>
            <Typography variant="subhead" tone="muted">
              {t("pages.developers.public.footerDescription")}
            </Typography>
          </div>
          <Button variant="brand" render={<Link to={connectPath} />}>
            <span>
              {isAuthenticated
                ? t("pages.developers.public.openDashboard")
                : t("pages.developers.public.primaryCta")}
            </span>
            <ArrowUpLeftIcon aria-hidden="true" className="size-4" />
          </Button>
        </Card>
      </main>
    </div>
  );
};
