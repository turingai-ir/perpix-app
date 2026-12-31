import { type FC, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { ChevronRightIcon } from "@animateicons/react/lucide";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useConnectTool } from "../../hooks/use-connect-tool";
import { useHandheld } from "../../hooks/use-handheld";
import { isToolId, type Tool, type ToolId, TOOLS } from "../../model/tools";
import { ToolIcon } from "../tool-icon";
import { ConnectCommand } from "./connect-command";
import { ConnectSettings } from "./connect-settings";
import { ConnectionWatch } from "./connection-watch";
import { DesktopHandoff } from "./desktop-handoff";
import { LowBalanceNotice } from "./low-balance-notice";
import { ModelChoice } from "./model-choice";

const ConnectSteps: FC<{ tool: ToolId }> = ({ tool }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const connect = useConnectTool(tool);
  const { label, tips, usesFastModel }: Tool = TOOLS[tool];

  if (!connect.created) {
    return (
      <Card variant="flat" className="flex flex-col gap-block">
        {connect.modelIds.length > 1 && (
          <ModelChoice
            label={t("pages.developers.connect.model")}
            modelIds={connect.modelIds}
            value={connect.model}
            onChange={connect.setModel}
          />
        )}
        {connect.modelIds.length > 1 && usesFastModel && (
          <ModelChoice
            label={t("pages.developers.connect.fastModel")}
            hint={t("pages.developers.connect.fastModelHint")}
            modelIds={connect.modelIds}
            value={connect.fastModel}
            onChange={connect.setFastModel}
          />
        )}
        <ConnectSettings
          settings={connect.settings}
          onChange={connect.setSettings}
        />
        {connect.errorKey && (
          <Alert variant="destructive" surface="solid" role="alert">
            <AlertDescription>{t(connect.errorKey)}</AlertDescription>
          </Alert>
        )}
        <Button
          variant="tinted"
          size="lg"
          loading={connect.isCreating}
          loadingText={t("pages.profile.apiKeys.creating")}
          onClick={() => void connect.create()}
        >
          {t("pages.developers.connect.create")}
        </Button>
      </Card>
    );
  }

  return (
    <Card variant="flat" className="flex flex-col gap-block">
      <div className="flex flex-col gap-1">
        <Typography variant="subhead">
          {t(`pages.developers.connect.instructions.${tool}`)}
        </Typography>
        <Typography variant="footnote" tone="muted">
          {t("pages.developers.connect.keyOnce")}
        </Typography>
      </div>
      <ConnectCommand
        tool={tool}
        apiKey={connect.created.token}
        model={connect.model}
        fastModel={connect.fastModel}
        onCopied={connect.markCopied}
      />
      <ConnectionWatch keyUuid={connect.created.uuid} toolLabel={label} />
      <Accordion variant="plain">
        <AccordionItem value="help">
          <AccordionTrigger>
            {t("pages.developers.connect.help")}
          </AccordionTrigger>
          <AccordionContent>
            <ul className="flex list-disc flex-col gap-2 ps-4 text-footnote text-muted-foreground">
              {tips.map((tip) => (
                <li key={tip}>
                  {t(`pages.developers.connect.tips.${tool}.${tip}`)}
                </li>
              ))}
              <li>{t("pages.developers.connect.helpErrors")}</li>
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
};

export const ConnectToolPage: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { tool } = useParams();
  const handheld = useHandheld();
  const [stay, setStay] = useState(false);

  if (!isToolId(tool)) {
    return (
      <Navigate to={APP_ROUTES_KEY.developers.connect.root.path} replace />
    );
  }
  const { label } = TOOLS[tool];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-block px-4 pt-[max(4rem,calc(env(safe-area-inset-top)+3.25rem))] pb-24 md:px-6 lg:py-6">
      <Link
        to={APP_ROUTES_KEY.developers.connect.root.path}
        {...iconAnimationProps()}
        className="flex min-h-touch items-center gap-1 self-start rounded-control text-footnote text-muted-foreground focus-ring hover:text-foreground"
      >
        <ChevronRightIcon
          aria-hidden="true"
          className="size-4 ltr:rotate-180"
        />
        {t("pages.developers.connect.back")}
      </Link>
      <header className="flex items-center gap-3">
        <ToolIcon tool={tool} active />
        <Typography variant="title-2" weight="semibold" render={<h2 />}>
          {t("pages.developers.connect.title", { tool: label })}
        </Typography>
      </header>
      <LowBalanceNotice />
      {handheld && !stay ? (
        <DesktopHandoff toolLabel={label} onStay={() => setStay(true)} />
      ) : (
        <ConnectSteps key={tool} tool={tool} />
      )}
    </div>
  );
};
