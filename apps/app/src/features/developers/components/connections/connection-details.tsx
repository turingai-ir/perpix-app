import type { FC } from "react";
import { Link } from "react-router";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@perpix/ui/components/sheet";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { ApiKeyItem } from "../../hooks/use-api-keys";
import { useGatewayRefusals } from "../../hooks/use-gateway-refusals";
import { useHandheld } from "../../hooks/use-handheld";
import { useMoney } from "../../hooks/use-money";
import { connectionState, timeAgo } from "../../model/connection";
import { scopeLabelKeys } from "../../model/scopes";
import { RefusalText } from "../usage/refusal-text";
import { ConnectionStateBadge } from "./connection-row";

const PROBLEM_DAYS = 7;

interface Props {
  connection: ApiKeyItem;
  now: number;
  onEdit: () => void;
  onRevoke: () => void;
  onClose: () => void;
}

export const ConnectionDetails: FC<Props> = ({
  connection,
  now,
  onEdit,
  onRevoke,
  onClose,
}) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const money = useMoney();
  const handheld = useHandheld();
  const refusals = (useGatewayRefusals(PROBLEM_DAYS).data ?? []).filter(
    (refusal) => refusal.token_uuid === connection.uuid,
  );
  const state = connectionState(connection, now);
  const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" });

  const spend = (spent: number | null, limit: number | null | undefined) =>
    `${money.formatPrimary(spent)} / ${limit ? money.formatPrimary(limit) : t("pages.profile.apiKeys.unlimited")}`;

  const facts = [
    ["today", spend(connection.today, connection.daily_limit_usdmicro)],
    ["month", spend(connection.month, connection.monthly_limit_usdmicro)],
    [
      "lastUsed",
      connection.last_used_at
        ? timeAgo(connection.last_used_at, now, i18n.language)
        : t("pages.profile.apiKeys.neverUsed"),
    ],
    ["expires", date.format(new Date(connection.expires_at))],
    [
      "access",
      connection.scopes.length > 0
        ? scopeLabelKeys(connection.scopes)
            .map((key) => t(key))
            .join("، ")
        : "—",
    ],
  ] as const;

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={handheld ? "bottom" : "inline-end"}
        closeLabel={t("pages.profile.apiKeys.close")}
      >
        <SheetHeader>
          <SheetTitle className="break-words">{connection.name}</SheetTitle>
          <div className="flex items-center gap-2">
            <ConnectionStateBadge state={state} />
            {connection.key_last4 && (
              <code dir="ltr" className="text-caption text-muted-foreground">
                {t("pages.profile.apiKeys.keyTail", {
                  last4: connection.key_last4,
                })}
              </code>
            )}
          </div>
        </SheetHeader>
        <SheetBody>
          <div className="flex flex-col gap-block">
            {state !== "active" && state !== "idle" && (
              <Alert
                variant={state === "unused" ? "info" : "warning"}
                surface="solid"
              >
                <AlertDescription>
                  {t(`pages.developers.connections.advice.${state}`)}
                </AlertDescription>
              </Alert>
            )}
            <dl className="flex flex-col divide-y divide-border/60">
              {facts.map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <dt className="text-footnote text-muted-foreground">
                    {t(`pages.developers.connections.facts.${label}`)}
                  </dt>
                  <dd className="text-footnote font-medium tabular-nums">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {refusals.length > 0 && (
              <section className="flex flex-col gap-3">
                <h3 className="text-subhead font-semibold">
                  {t("pages.developers.connections.recentProblems")}
                </h3>
                {refusals.map((refusal) => (
                  <RefusalText
                    key={refusal.reason}
                    refusal={refusal}
                    now={now}
                  />
                ))}
              </section>
            )}
          </div>
        </SheetBody>
        <SheetFooter>
          <Button variant="tinted" disabled={money.isPending} onClick={onEdit}>
            {t("pages.developers.connections.edit")}
          </Button>
          <Link
            to={APP_ROUTES_KEY.developers.connect.root.path}
            className={buttonVariants({ variant: "outline" })}
          >
            {t("pages.developers.connections.replaceKey")}
          </Link>
          <Button
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={onRevoke}
          >
            {t("pages.developers.connections.disconnect")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
