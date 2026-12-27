import type { FC } from "react";
import { NavLink, useLocation } from "react-router";
import {
  ActivityIcon,
  BookOpenIcon,
  CpuIcon,
  PlugIcon,
  TerminalIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { PageHeader } from "@perpix/ui/components/page-header";
import { Typography } from "@perpix/ui/components/typography";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useWallet, useWalletChargeDialog } from "@/features/wallet";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { AREA_HUES } from "@/shared/lib/area-hues";
import { useApiKeys } from "../hooks/use-api-keys";
import { useMoney } from "../hooks/use-money";
import { ConnectionsPanel } from "./connections/connections-panel";
import { GuidePanel } from "./guide/guide-panel";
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
  {
    to: developers.connect.root.path,
    labelKey: "pages.developers.tabs.guide",
    Icon: BookOpenIcon,
  },
] as const;

const TAB_LINK_CLASS =
  "focus-ring flex min-h-touch flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-subhead font-semibold text-muted-foreground transition-colors duration-(--duration-press) hover-capable:hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-raised dark:aria-[current=page]:bg-foreground/14 motion-reduce:transition-none sm:flex-none sm:px-4";

const Balance: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const wallet = useWallet();
  const { openWalletCharge } = useWalletChargeDialog();
  const money = useMoney();

  let balance = t("pages.profile.finance.loading");
  let tomanHint: string | null = null;
  if (wallet.isError) balance = t("pages.profile.finance.unavailable");
  if (wallet.isSuccess) {
    balance = money.formatPrimary(wallet.data?.balance_usdmicro);
    tomanHint = money.formatSecondary(wallet.data?.balance_usdmicro);
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-card glass-flat px-4 py-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
      <div className="flex flex-col">
        <Typography variant="caption" tone="muted">
          {t("pages.developers.balance")}
        </Typography>
        <Typography variant="headline" weight="semibold" numeric>
          {balance}
        </Typography>
        {tomanHint && (
          <Typography variant="caption" tone="muted" numeric>
            {tomanHint}
          </Typography>
        )}
      </div>
      <Button
        variant="tinted"
        size="sm"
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
    <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-block px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-24 md:px-6 lg:py-6">
      <PageHeader
        title={t("pages.developers.title")}
        icon={<TerminalIcon />}
        hue={AREA_HUES.developers}
        insetStart
        actions={<Balance />}
        className="max-sm:*:data-[slot=page-header-actions]:w-full max-sm:*:data-[slot=page-header-actions]:*:flex-1"
      />

      <nav
        aria-label={t("pages.developers.tabs.label")}
        className="flex gap-1 overflow-x-auto rounded-full glass-flat p-1"
      >
        {TABS.map(({ to, labelKey, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === developers.path}
            viewTransition
            {...iconAnimationProps()}
            className={TAB_LINK_CLASS}
          >
            <Icon aria-hidden="true" size={16} className="shrink-0" />
            <span>{t(labelKey)}</span>
          </NavLink>
        ))}
      </nav>

      {pathname === developers.path && <ConnectionsPanel />}
      {pathname === developers.connect.root.path && <GuidePanel />}
      {pathname === developers.models.path && <ModelsPanel />}
      {pathname === developers.usage.path && <UsageTab />}
    </div>
  );
};
