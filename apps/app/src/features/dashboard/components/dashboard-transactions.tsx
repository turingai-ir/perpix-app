import { Link as RouterLink } from "react-router";
import {
  ArrowDownLeftIcon,
  ArrowUpLeftIcon,
  ArrowUpRightIcon,
  RotateCcwIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Skeleton, SkeletonText } from "@perpix/ui/components/skeleton";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import type { SchemaWalletTransactionResponse } from "@/shared/api";
import { ErrorState } from "@/shared/components/error-state";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { dayjs } from "@/shared/lib/dayjs";
import { formatTokenAmount } from "@/shared/utils";
import { DashboardSectionHeader } from "./dashboard-parts";

interface DashboardTransactionsProps {
  isLoading: boolean;
  isError?: boolean;
  onRetry?: () => void;
  transactions: readonly SchemaWalletTransactionResponse[];
}

const transactionIcons = {
  DEPOSIT: ArrowDownLeftIcon,
  REFUND: RotateCcwIcon,
  WITHDRAW: ArrowUpRightIcon,
};

export function DashboardTransactions({
  isLoading,
  isError = false,
  onRetry,
  transactions,
}: DashboardTransactionsProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  if (isLoading) {
    return (
      <Card variant="glass" padding="default" className="gap-3">
        <Skeleton className="h-6 w-32 rounded-control" />
        <SkeletonText lines={3} />
      </Card>
    );
  }

  return (
    <Card
      variant="glass"
      padding="default"
      render={<section aria-labelledby="transactions-heading" />}
      data-dashboard-panel
      className="gap-3"
    >
      <DashboardSectionHeader
        eyebrow={t("pages.root.dashboard.transactions.eyebrow")}
        title={t("pages.root.dashboard.transactions.title")}
        titleId="transactions-heading"
        action={
          <Button
            size="xs"
            shape="pill"
            variant="ghost"
            render={
              <RouterLink
                to={APP_ROUTES_KEY.profile.walletTransactions.path}
                viewTransition
              />
            }
          >
            {t("pages.root.dashboard.actions.viewAll")}
            <ArrowUpLeftIcon aria-hidden />
          </Button>
        }
      />
      {isError && transactions.length === 0 ? (
        <ErrorState
          layout="inline"
          description={t("pages.root.dashboard.partialError")}
          onRetry={onRetry}
        />
      ) : transactions.length ? (
        <div className="grid gap-1.5">
          {transactions.map((transaction) => {
            const Icon = transactionIcons[transaction.type];
            const amount = formatTokenAmount(transaction.amount_usdmicro);
            return (
              <div
                key={transaction.transaction_uuid}
                className="flex min-w-0 items-center gap-3 rounded-control bg-muted/40 px-3 py-2"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-muted">
                  <Icon className="size-4 text-foreground/80" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <Typography variant="subhead" truncate>
                    {t(
                      `pages.root.dashboard.transactions.types.${transaction.type.toLowerCase()}`,
                    )}
                  </Typography>
                  <Typography variant="caption" tone="muted">
                    {dayjs(transaction.created_at)
                      .calendar("jalali")
                      .locale("fa")
                      .format("YYYY/MM/DD")}
                  </Typography>
                </span>
                <Typography
                  render={<span dir="ltr" />}
                  variant="subhead"
                  weight="semibold"
                  numeric
                >
                  {amount}
                </Typography>
              </div>
            );
          })}
        </div>
      ) : (
        <Typography
          variant="subhead"
          tone="muted"
          align="center"
          className="py-4"
        >
          {t("pages.root.dashboard.transactions.empty")}
        </Typography>
      )}
    </Card>
  );
}
