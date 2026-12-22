import { type FC, useState } from "react";
import { NavLink, useLocation, useSearchParams } from "react-router";
import {
  ActivityIcon,
  CpuIcon,
  KeyIcon,
  PlusIcon,
  TerminalIcon,
  WalletIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useWallet, useWalletChargeDialog } from "@/features/wallet";
import { FinancePageHeader } from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount, HttpStatus } from "@/shared/utils";
import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import { type ApiKeyItem, useApiKeys } from "../hooks/use-api-keys";
import { formatApiTokenAmount } from "../model/limits";
import { ApiKeysListPanel } from "./api-keys-list-panel";
import { CreateApiKeyDialog } from "./create-api-key-dialog";
import { DevelopersFaq } from "./developers-faq";
import { EditApiKeyDialog } from "./edit-api-key-dialog";
import { ModelsPanel } from "./models-panel";
import { QuickstartPanel } from "./quickstart-panel";
import { RevokeApiKeyDialog } from "./revoke-api-key-dialog";
import { UsageLogPanel } from "./usage-log-panel";

type DevelopersTab = "quickstart" | "keys" | "models" | "usage";

const TAB_ITEMS = [
  {
    to: APP_ROUTES_KEY.developers.path,
    labelKey: "pages.developers.tabs.quickstart",
    Icon: TerminalIcon,
    end: true,
  },
  {
    to: APP_ROUTES_KEY.developers.keys.path,
    labelKey: "pages.developers.tabs.keys",
    Icon: KeyIcon,
    end: false,
  },
  {
    to: APP_ROUTES_KEY.developers.models.path,
    labelKey: "pages.developers.tabs.models",
    Icon: CpuIcon,
    end: false,
  },
  {
    to: APP_ROUTES_KEY.developers.usage.path,
    labelKey: "pages.developers.tabs.usage",
    Icon: ActivityIcon,
    end: false,
  },
] as const;

const TAB_LINK_CLASS =
  "focus-ring flex min-h-touch shrink-0 items-center gap-2 rounded-control px-4 text-subhead font-semibold text-muted-foreground transition-colors duration-(--duration-press) hover-capable:hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-raised motion-reduce:transition-none";

function resolveTab(pathname: string): DevelopersTab {
  if (pathname.startsWith(APP_ROUTES_KEY.developers.keys.path)) return "keys";
  if (pathname.startsWith(APP_ROUTES_KEY.developers.models.path)) {
    return "models";
  }
  if (pathname.startsWith(APP_ROUTES_KEY.developers.usage.path)) return "usage";
  return "quickstart";
}

export const DevelopersPage: FC = () => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const numFormatter = new Intl.NumberFormat(i18n.language);
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const walletState = useWallet();
  const { openWalletCharge } = useWalletChargeDialog();
  const keys = useApiKeys();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ApiKeyItem | null>(null);
  const [revoking, setRevoking] = useState<ApiKeyItem | null>(null);

  const tab = resolveTab(pathname);
  const selectedModel = searchParams.get("model") ?? undefined;
  const balance = walletState.data?.balance_usdmicro ?? 0;

  let balanceLabel = t("pages.profile.finance.loading");
  if (walletState.isError) balanceLabel = t("pages.profile.finance.unavailable");
  if (walletState.isSuccess) {
    balanceLabel = `${formatTokenAmount(balance)} ${t("common.token")}`;
  }

  const confirmRevoke = async () => {
    if (!revoking) return;
    const revokedName = revoking.name;
    try {
      await keys.revokeKey(revoking.uuid);
      toast.success(
        t("pages.profile.apiKeys.revokeSuccess", { name: revokedName }),
      );
      setRevoking(null);
    } catch (error) {
      if (
        error instanceof FetchHttpError &&
        error.response.status === HttpStatus.NOT_FOUND
      ) {
        toast.error(t("pages.profile.apiKeys.revokeMissing"));
        setRevoking(null);
        void keys.refresh();
      }
    }
  };

  return (
    <div className="mx-auto flex min-h-full w-full max-w-7xl flex-col gap-5 px-4 pt-16 pb-24 md:px-6 lg:py-6">
      <FinancePageHeader
        title={t("pages.developers.title")}
        description={t("pages.developers.description")}
      >
        <Badge variant="outline" className="gap-1.5">
          <WalletIcon aria-hidden="true" className="size-3.5" />
          <span className="tabular-nums">{balanceLabel}</span>
        </Badge>
        <Button
          variant="outline"
          type="button"
          disabled={!walletState.isSuccess}
          onClick={() => openWalletCharge(undefined, "2000")}
        >
          {t("pages.developers.walletCharge")}
        </Button>
        <Button
          variant="tinted"
          type="button"
          disabled={keys.activeCount >= keys.maxKeys}
          onClick={() => setCreating(true)}
        >
          <PlusIcon aria-hidden="true" className="size-4" />
          <span>{t("pages.profile.apiKeys.create")}</span>
        </Button>
      </FinancePageHeader>

      {(keys.items.length > 0 || tab !== "quickstart") && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
          <Card variant="flat" padding="sm" className="flex flex-col gap-1">
            <Typography variant="caption" tone="muted" truncate>
              {t("pages.developers.summary.activeKeys")}
            </Typography>
            <Typography variant="title-3" weight="semibold" numeric>
              {t("pages.developers.summary.keysRatio", {
                count: numFormatter.format(keys.items.length),
                max: numFormatter.format(keys.maxKeys),
              })}
            </Typography>
          </Card>
          <Card variant="flat" padding="sm" className="flex flex-col gap-1">
            <Typography variant="caption" tone="muted" truncate>
              {t("pages.developers.summary.todaySpend")}
            </Typography>
            <Typography variant="title-3" weight="semibold" numeric>
              <bdi>{formatApiTokenAmount(keys.totalToday)}</bdi>
            </Typography>
          </Card>
          <Card variant="flat" padding="sm" className="flex flex-col gap-1">
            <Typography variant="caption" tone="muted" truncate>
              {t("pages.developers.summary.monthSpend")}
            </Typography>
            <Typography variant="title-3" weight="semibold" numeric>
              <bdi>{formatApiTokenAmount(keys.totalMonth)}</bdi>
            </Typography>
          </Card>
        </div>
      )}

      <nav aria-label={t("pages.developers.tabs.label")}>
        <ScrollArea
          orientation="horizontal"
          className="rounded-panel glass-flat p-1"
        >
          <div className="flex gap-1">
            {TAB_ITEMS.map(({ to, labelKey, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                viewTransition
                className={TAB_LINK_CLASS}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span>{t(labelKey)}</span>
              </NavLink>
            ))}
          </div>
        </ScrollArea>
      </nav>

      {tab === "quickstart" && (
        <>
          <QuickstartPanel
            selectedModel={selectedModel}
            hasActiveKeys={keys.items.length > 0}
            hasAnyRequest={(keys.totalMonth ?? 0) > 0}
            onCreateKey={() => setCreating(true)}
          />
          <DevelopersFaq />
        </>
      )}
      {tab === "keys" && (
        <ApiKeysListPanel
          items={keys.items}
          now={keys.now}
          activeCount={keys.activeCount}
          maxKeys={keys.maxKeys}
          isLoading={keys.isLoading}
          isError={keys.isError}
          isUsageError={keys.isUsageError}
          onRefresh={() => void keys.refresh()}
          onRetryUsage={keys.retryUsage}
          onCreateKey={() => setCreating(true)}
          onEditKey={setEditing}
          onRevokeKey={setRevoking}
        />
      )}
      {tab === "models" && <ModelsPanel />}
      {tab === "usage" && <UsageLogPanel allKeysById={keys.allKeysById} />}

      {creating && (
        <CreateApiKeyDialog
          isCreating={keys.isCreating}
          createKey={keys.createKey}
          onClose={() => setCreating(false)}
        />
      )}
      {editing && (
        <EditApiKeyDialog
          apiKey={editing}
          isUpdating={keys.isUpdating}
          onUpdate={keys.updateKey}
          onClose={() => setEditing(null)}
        />
      )}
      {revoking && (
        <RevokeApiKeyDialog
          name={revoking.name}
          isRevoking={keys.isRevoking}
          onConfirm={() => void confirmRevoke()}
          onClose={() => setRevoking(null)}
        />
      )}
    </div>
  );
};
