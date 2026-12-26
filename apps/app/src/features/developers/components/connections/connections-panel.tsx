import { type FC, useState } from "react";
import { Link, useLocation } from "react-router";
import { PlusIcon } from "@animateicons/react/lucide";

import {
  Alert,
  AlertAction,
  AlertDescription,
} from "@perpix/ui/components/alert";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import {
  ProfileListError,
  ProfileListLoading,
} from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useApiKeys } from "../../hooks/use-api-keys";
import { useMoney } from "../../hooks/use-money";
import { useRevokeConnection } from "../../hooks/use-revoke-connection";
import { sortConnections } from "../../model/connection";
import { LowBalanceNotice } from "../connect/low-balance-notice";
import { ToolPicker } from "../connect/tool-picker";
import { ConnectionDetails } from "./connection-details";
import { ConnectionRow } from "./connection-row";
import { EditConnectionDialog } from "./edit-connection-dialog";
import { RevokeConnectionDialog } from "./revoke-connection-dialog";

/** The user's connected tools; with none yet, the first step of connecting one. */
export const ConnectionsPanel: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const keys = useApiKeys();
  const money = useMoney();
  const revoke = useRevokeConnection(keys);
  // The usage page links here to one connection.
  const linked = useLocation().state as { connection?: string } | null;
  const [selection, setSelection] = useState<{
    uuid: string;
    view: "details" | "edit" | "revoke";
  } | null>(() =>
    linked?.connection ? { uuid: linked.connection, view: "details" } : null,
  );

  if (keys.isLoading) return <ProfileListLoading />;
  if (keys.isError) {
    return <ProfileListError onRetry={() => void keys.refresh()} />;
  }
  if (keys.items.length === 0) return <ToolPicker />;

  const selected = keys.items.find((item) => item.uuid === selection?.uuid);
  const close = () => setSelection(null);
  const show = (view: "edit" | "revoke") =>
    setSelection((current) => current && { ...current, view });

  return (
    <div className="flex flex-col gap-block">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <Typography variant="title-3" weight="semibold" render={<h3 />}>
            {t("pages.developers.connections.title")}
          </Typography>
          <Typography variant="footnote" tone="muted" numeric>
            {t("pages.developers.connections.todaySpent", {
              amount: money.formatPrimary(keys.totalToday),
            })}
          </Typography>
        </div>
        <Link
          to={APP_ROUTES_KEY.developers.connect.root.path}
          {...iconAnimationProps()}
          className={buttonVariants({ variant: "tinted" })}
        >
          <PlusIcon aria-hidden="true" size={16} />
          {t("pages.developers.connections.add")}
        </Link>
      </div>
      <LowBalanceNotice />
      {keys.isUsageError && (
        <Alert variant="warning" surface="solid" role="alert">
          <AlertDescription>
            {t("pages.profile.apiKeys.usageFailed")}
          </AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm" onClick={keys.retryUsage}>
              {t("pages.profile.apiKeys.retryUsage")}
            </Button>
          </AlertAction>
        </Alert>
      )}
      <ul className="grid gap-3 lg:grid-cols-2">
        {sortConnections(keys.items, keys.now).map((connection) => (
          <li key={connection.uuid}>
            <ConnectionRow
              connection={connection}
              now={keys.now}
              onOpen={() =>
                setSelection({ uuid: connection.uuid, view: "details" })
              }
            />
          </li>
        ))}
      </ul>

      {selected && selection?.view === "details" && (
        <ConnectionDetails
          connection={selected}
          now={keys.now}
          onEdit={() => show("edit")}
          onRevoke={() => show("revoke")}
          onClose={close}
        />
      )}
      {selected && selection?.view === "edit" && (
        <EditConnectionDialog
          apiKey={selected}
          isUpdating={keys.isUpdating}
          onUpdate={keys.updateKey}
          onClose={close}
        />
      )}
      {selected && selection?.view === "revoke" && (
        <RevokeConnectionDialog
          name={selected.name}
          isRevoking={keys.isRevoking}
          onConfirm={() =>
            void revoke(selected).then((gone) => gone && close())
          }
          onClose={close}
        />
      )}
    </div>
  );
};
