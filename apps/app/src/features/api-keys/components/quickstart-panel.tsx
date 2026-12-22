import type { FC } from "react";
import { Link } from "react-router";
import {
  ActivityIcon,
  ArrowDownIcon,
  CircleCheckIcon,
  CpuIcon,
  LockKeyholeIcon,
  PlusIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
} from "@animateicons/react/lucide";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Badge } from "@perpix/ui/components/badge";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useGatewayModels } from "../hooks/use-gateway-models";
import { IS_GATEWAY_URL_CONFIGURED } from "../model/snippets";
import { QuickstartWorkbench } from "./quickstart-workbench";

interface Props {
  selectedModel?: string;
  hasActiveKeys: boolean;
  hasAnyRequest: boolean;
  onCreateKey: () => void;
  modelsHref?: string;
  usageHref?: string;
}

export const QuickstartPanel: FC<Props> = ({
  selectedModel,
  hasActiveKeys,
  hasAnyRequest,
  onCreateKey,
  modelsHref = APP_ROUTES_KEY.developers.models.path,
  usageHref = APP_ROUTES_KEY.developers.usage.path,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const modelsLinkClass = buttonVariants({ variant: "outline", size: "sm" });
  const modelsQuery = useGatewayModels();
  const modelIds = (modelsQuery.data ?? []).map(
    (model) => model.public_id ?? model.name,
  );

  const scrollToSnippet = () => {
    document
      .getElementById("quickstart-snippet")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex flex-col gap-5">
      {!IS_GATEWAY_URL_CONFIGURED && (
        <Alert variant="warning" surface="solid">
          <AlertDescription>
            {t("pages.developers.quickstart.urlUnsetNotice")}
          </AlertDescription>
        </Alert>
      )}

      {/* Clear value proposition & why to use it */}
      {!hasActiveKeys ? (
        <Card
          variant="flat"
          padding="lg"
          className="flex flex-col gap-5 border-primary/20 bg-primary/5"
        >
          <div className="flex flex-col gap-2">
            <Badge variant="tinted" size="sm" className="w-fit">
              {t("pages.developers.public.eyebrow")}
            </Badge>
            <Typography variant="title-2" weight="semibold">
              {t("pages.developers.public.heroTitle")}
            </Typography>
            <Typography
              variant="subhead"
              tone="muted"
              className="max-w-2xl leading-relaxed"
            >
              {t("pages.developers.public.heroDescription")}
            </Typography>
          </div>

          <div className="grid gap-3 border-t border-border/60 pt-4 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <LockKeyholeIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <div className="flex flex-col gap-0.5">
                <Typography variant="footnote" weight="semibold">
                  {t("pages.developers.quickstart.trustNoPromptTitle")}
                </Typography>
                <Typography variant="caption" tone="muted">
                  {t("pages.developers.quickstart.trustNoPromptDesc")}
                </Typography>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheckIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-success"
              />
              <div className="flex flex-col gap-0.5">
                <Typography variant="footnote" weight="semibold">
                  {t("pages.developers.quickstart.trustZeroChargeTitle")}
                </Typography>
                <Typography variant="caption" tone="muted">
                  {t("pages.developers.quickstart.trustZeroChargeDesc")}
                </Typography>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <RefreshCwIcon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <div className="flex flex-col gap-0.5">
                <Typography variant="footnote" weight="semibold">
                  {t("pages.developers.quickstart.trustFailoverTitle")}
                </Typography>
                <Typography variant="caption" tone="muted">
                  {t("pages.developers.quickstart.trustFailoverDesc")}
                </Typography>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="tinted" onClick={onCreateKey}>
              <PlusIcon aria-hidden="true" className="size-4" />
              <span>{t("pages.developers.empty.cta")}</span>
            </Button>
            {modelsHref.startsWith("#") ? (
              <a href={modelsHref} className={modelsLinkClass}>
                <CpuIcon aria-hidden="true" className="size-4" />
                <span>{t("pages.developers.quickstart.modelsLink")}</span>
              </a>
            ) : (
              <Link to={modelsHref} className={modelsLinkClass}>
                <CpuIcon aria-hidden="true" className="size-4" />
                <span>{t("pages.developers.quickstart.modelsLink")}</span>
              </Link>
            )}
          </div>
        </Card>
      ) : (
        <Alert
          variant={hasAnyRequest ? "success" : "info"}
          surface="solid"
          icon={
            hasAnyRequest ? <CircleCheckIcon aria-hidden="true" /> : undefined
          }
        >
          <AlertDescription>
            {hasAnyRequest
              ? t("pages.developers.quickstart.firstCallReceived")
              : `${t("pages.developers.quickstart.waitingFirstCall")} ${t("pages.developers.quickstart.firstCallHint")}`}
          </AlertDescription>
        </Alert>
      )}

      {/* State-aware 3-step checklist */}
      <div className="grid gap-3 md:grid-cols-3">
        <Card variant="flat" padding="default" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Typography variant="headline" weight="semibold">
              {t("pages.developers.quickstart.step1Title")}
            </Typography>
            {hasActiveKeys && (
              <Badge variant="success" size="sm" className="gap-1">
                <CircleCheckIcon aria-hidden="true" className="size-3" />
                <span>{t("pages.developers.quickstart.stepDone")}</span>
              </Badge>
            )}
          </div>
          <Typography variant="subhead" tone="muted" className="flex-1">
            {t("pages.developers.quickstart.step1Desc")}
          </Typography>
          <Button
            variant={hasActiveKeys ? "outline" : "tinted"}
            size="sm"
            onClick={onCreateKey}
          >
            <PlusIcon aria-hidden="true" className="size-4" />
            <span>{t("pages.developers.quickstart.step1Cta")}</span>
          </Button>
        </Card>

        <Card variant="flat" padding="default" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Typography variant="headline" weight="semibold">
              {t("pages.developers.quickstart.step2Title")}
            </Typography>
          </div>
          <Typography variant="subhead" tone="muted" className="flex-1">
            {t("pages.developers.quickstart.step2Desc")}
          </Typography>
          <Button variant="outline" size="sm" onClick={scrollToSnippet}>
            <ArrowDownIcon aria-hidden="true" className="size-4" />
            <span>{t("pages.developers.quickstart.step2Cta")}</span>
          </Button>
        </Card>

        <Card variant="flat" padding="default" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <Typography variant="headline" weight="semibold">
              {t("pages.developers.quickstart.step3Title")}
            </Typography>
            {hasAnyRequest && (
              <Badge variant="success" size="sm" className="gap-1">
                <CircleCheckIcon aria-hidden="true" className="size-3" />
                <span>{t("pages.developers.quickstart.stepConnected")}</span>
              </Badge>
            )}
          </div>
          <Typography variant="subhead" tone="muted" className="flex-1">
            {t("pages.developers.quickstart.step3Desc")}
          </Typography>
          <Button variant="outline" size="sm" render={<Link to={usageHref} />}>
            <ActivityIcon aria-hidden="true" className="size-4" />
            <span>{t("pages.developers.quickstart.step3Cta")}</span>
          </Button>
        </Card>
      </div>

      {/* Main interactive setup workbench */}
      <QuickstartWorkbench models={modelIds} selectedModel={selectedModel} />
    </div>
  );
};
