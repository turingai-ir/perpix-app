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
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useConnectTool } from "../../hooks/use-connect-tool";
import { useHandheld } from "../../hooks/use-handheld";
import { isToolId } from "../../model/connect-tools";
import {
  getToolOption,
  TOOL_TIPS,
  type ToolSnippetId,
} from "../../model/snippets";
import { ToolIcon } from "../tool-icon";
import { ConnectCommand } from "./connect-command";
import { ConnectSettings } from "./connect-settings";
import { ConnectionWatch } from "./connection-watch";
import { DesktopHandoff } from "./desktop-handoff";
import { LowBalanceNotice } from "./low-balance-notice";

const ConnectSteps: FC<{ tool: ToolSnippetId }> = ({ tool }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const connect = useConnectTool(tool);
  const { label } = getToolOption(tool);

  if (!connect.created) {
    return (
      <Card variant="flat" className="flex flex-col gap-block">
        <ConnectSettings
          settings={connect.settings}
          onChange={connect.setSettings}
          modelIds={connect.modelIds}
          model={connect.model}
          onModelChange={connect.setModel}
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
              {(TOOL_TIPS[tool] ?? []).map((tip) => (
                <li key={tip}>
                  {t(`pages.developers.quickstart.tools.${tool}.${tip}`)}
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
  const { label } = getToolOption(tool);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col gap-block px-4 pt-16 pb-24 md:px-6 lg:py-6">
      <Link
        to={APP_ROUTES_KEY.developers.connect.root.path}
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
