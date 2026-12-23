import type { FC } from "react";
import { NavLink, useLocation } from "react-router";
import { ActivityIcon, CpuIcon, PlugIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useWallet, useWalletChargeDialog } from "@/features/wallet";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useApiKeys } from "../hooks/use-api-keys";
import { useMoney } from "../hooks/use-money";
import { ToolPicker } from "./connect/tool-picker";
import { ConnectionsPanel } from "./connections/connections-panel";
import { ModelsPanel } from "./models/models-panel";
import { UsagePanel } from "./usage/usage-panel";

const { developers } = APP_ROUTES_KEY;

const TABS = [
  {
    to: developers.path,
    labelKey: "pages.developers.tabs.connections",
    Icon: PlugIcon,
  },
  {
    to: developers.usage.path,
    labelKey: "pages.developers.tabs.usage",
    Icon: ActivityIcon,
  },
  {
    to: developers.models.path,
    labelKey: "pages.developers.tabs.models",
    Icon: CpuIcon,
  },
] as const;

const TAB_LINK_CLASS =
  "focus-ring flex min-h-touch flex-1 items-center justify-center gap-2 rounded-control px-3 text-subhead font-semibold text-muted-foreground transition-colors duration-(--duration-press) hover-capable:hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-raised motion-reduce:transition-none sm:flex-none sm:px-4";

const Balance: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const wallet = useWallet();
  const { openWalletCharge } = useWalletChargeDialog();
  const money = useMoney();

  let balance = t("pages.profile.finance.loading");
  if (wallet.isError) balance = t("pages.profile.finance.unavailable");
  if (wallet.isSuccess) balance = money.format(wallet.data?.balance_usdmicro);

  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <Typography variant="caption" tone="muted">
          {t("pages.developers.balance")}
        </Typography>
        <Typography variant="headline" weight="semibold" numeric>
          {balance}
        </Typography>
      </div>
      <Button
        variant="outline"
        disabled={!wallet.isSuccess}
        onClick={() => openWalletCharge(undefined, "2000")}
      >
        {t("pages.developers.walletCharge")}
      </Button>
    </div>
  );
};

const UsageTab: FC = () => {
  const { allKeysById, now } = useApiKeys();
  return <UsagePanel allKeysById={allKeysById} now={now} />;
};

export const DevelopersPage: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { pathname } = useLocation();

  return (
    <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-block px-4 pt-16 pb-24 md:px-6 lg:py-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Typography variant="title-2" weight="semibold" render={<h2 />}>
          {t("pages.developers.title")}
        </Typography>
        <Balance />
      </header>

      <nav
        aria-label={t("pages.developers.tabs.label")}
        className="flex gap-1 rounded-card glass-flat p-1"
      >
        {TABS.map(({ to, labelKey, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === developers.path}
            viewTransition
            className={TAB_LINK_CLASS}
          >
            <Icon aria-hidden="true" size={16} className="shrink-0" />
            <span>{t(labelKey)}</span>
          </NavLink>
        ))}
      </nav>

      {pathname === developers.path && <ConnectionsPanel />}
      {pathname === developers.connect.root.path && <ToolPicker />}
      {pathname === developers.models.path && <ModelsPanel />}
      {pathname === developers.usage.path && <UsageTab />}
    </div>
  );
};
