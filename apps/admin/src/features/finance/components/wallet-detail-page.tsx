import { useState } from "react";
import { useParams, Link } from "react-router";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import {
  WalletIcon,
  UserIcon,
  CalendarIcon,
  LockIcon,
  LockOpenIcon,
  CheckIcon,
  CopyIcon,
  CirclePlusIcon,
  ArrowUpRightIcon,
  ArrowDownLeftIcon,
  RefreshCwIcon,
  LoaderCircleIcon,
  DollarSignIcon,
  ReceiptIcon,
} from "@animateicons/react/lucide";
import { useWalletDetail } from "../hooks/use-wallet-detail";
import {
  useWalletTransactions,
  type WalletTransactionRowItem,
} from "../hooks/use-wallet-transactions";
import { useFinanceActions } from "../hooks/use-finance-actions";
import { DetailPageLayout } from "@/components/custom/detail-page-layout";
import {
  BalanceChange,
  UsdmicroAmount,
  UsdmicroInputHint,
} from "@/components/custom/usdmicro-amount";
import { parseUsdmicro } from "@/utils/usdmicro";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/custom/data-table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogPopup,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useAppTranslate } from "@/hooks";
import { UsdmicroInput } from "@/components/custom/usdmicro-input";

const formatDate = (isoString?: string | null) => {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

export function WalletDetailPage() {
  const { t } = useAppTranslate();
  const { walletUuid = "" } = useParams<{ walletUuid: string }>();
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Charge Modal state
  const [isChargeOpen, setIsChargeOpen] = useState(false);
  const [chargeAmountUsdmicro, setChargeAmountUsdmicro] = useState("1000000");
  const [chargeReason, setChargeReason] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);

  const {
    data: wallet,
    isPending,
    isError,
    error,
    refetch,
  } = useWalletDetail(walletUuid);
  const {
    data: transactionsData,
    isPending: isTxPending,
    isError: isTxError,
    refetch: refetchTx,
  } = useWalletTransactions(walletUuid, wallet?.user_uuid);

  const { chargeWallet, isCharging } = useFinanceActions();

  const handleCopy = (field: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleChargeSubmit = async () => {
    if (!wallet) return;
    const amountUsdmicro = parseUsdmicro(chargeAmountUsdmicro);
    if (amountUsdmicro === null || amountUsdmicro <= 0) return;

    try {
      await chargeWallet({
        walletUuid: wallet.uuid,
        userUuid: wallet.user_uuid,
        amountUsdmicro,
        reason: chargeReason.trim() || undefined,
      });
      setIsChargeOpen(false);
      void refetch();
      void refetchTx();
    } catch {
      // error handled in hook
    }
  };

  const txColumns: DataTableColumn<WalletTransactionRowItem>[] = [
    {
      id: "uuid",
      header: t("features.finance.transactions.columns.id", {
        defaultValue: "شناسه تراکنش",
      }),
      cell: (tx) => {
        const isCopied = copiedField === tx.transaction_uuid;
        return (
          <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <span title={tx.transaction_uuid}>
              {tx.transaction_uuid.slice(0, 8)}…{tx.transaction_uuid.slice(-4)}
            </span>
            <button
              type="button"
              onClick={() =>
                handleCopy(tx.transaction_uuid, tx.transaction_uuid)
              }
              aria-label="کپی شناسه"
              {...iconAnimationProps()}
              className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {isCopied ? (
                <CheckIcon className="size-3 text-emerald-600" />
              ) : (
                <CopyIcon className="size-3" />
              )}
            </button>
          </div>
        );
      },
    },
    {
      id: "type",
      header: t("features.finance.transactions.columns.type", {
        defaultValue: "نوع",
      }),
      cell: (tx) => {
        if (tx.type === "DEPOSIT") {
          return (
            <Badge variant="success" className="gap-1">
              <ArrowDownLeftIcon className="size-3" />
              {t("features.finance.transactions.typeLabels.DEPOSIT", {
                defaultValue: "واریز",
              })}
            </Badge>
          );
        }
        if (tx.type === "WITHDRAW") {
          return (
            <Badge variant="destructive" className="gap-1">
              <ArrowUpRightIcon className="size-3" />
              {t("features.finance.transactions.typeLabels.WITHDRAW", {
                defaultValue: "برداشت",
              })}
            </Badge>
          );
        }
        return (
          <Badge variant="warning" className="gap-1">
            <RefreshCwIcon className="size-3" />
            {t("features.finance.transactions.typeLabels.REFUND", {
              defaultValue: "بازگشت",
            })}
          </Badge>
        );
      },
    },
    {
      id: "amount",
      header: t("features.finance.transactions.columns.amount", {
        defaultValue: "مبلغ",
      }),
      cell: (tx) => (
        <UsdmicroAmount
          value={tx.amount_usdmicro ?? 0}
          amountClassName="text-sm font-semibold"
        />
      ),
    },
    {
      id: "balance_change",
      header: t("features.finance.transactions.columns.balanceChange", {
        defaultValue: "تغییر موجودی",
      }),
      cell: (tx) => (
        <BalanceChange
          before={tx.balance_before ?? 0}
          after={tx.balance_after ?? 0}
        />
      ),
    },
    {
      id: "created_at",
      header: t("features.finance.transactions.columns.date", {
        defaultValue: "تاریخ",
      }),
      cell: (tx) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatDate(tx.created_at)}
        </span>
      ),
    },
  ];

  return (
    <DetailPageLayout
      breadcrumbs={[
        {
          label: t("features.finance.menuTitle", { defaultValue: "مالی" }),
        },
        {
          label: t("features.finance.wallets.title", {
            defaultValue: "کیف پول‌ها",
          }),
          href: "/finance/wallets",
        },
        {
          label: wallet?.name || walletUuid.slice(0, 8),
        },
      ]}
      backHref="/finance/wallets"
      backLabel={t("features.finance.wallets.backToList", {
        defaultValue: "بازگشت به لیست کیف پول‌ها",
      })}
      title={
        <div className="flex items-center gap-2">
          <WalletIcon className="size-6 text-primary" />
          <span>
            {wallet?.name || t("common.wallet", { defaultValue: "کیف پول" })}
          </span>
        </div>
      }
      subtitle={wallet?.uuid}
      isLoading={isPending}
      isError={isError}
      errorMessage={error instanceof Error ? error.message : undefined}
      onRetry={() => {
        void refetch();
      }}
      badges={
        wallet && (
          <div className="flex flex-wrap items-center gap-2">
            {wallet.is_active ? (
              <Badge variant="success">فعال</Badge>
            ) : (
              <Badge variant="destructive">غیرفعال</Badge>
            )}
            {wallet.is_locked ? (
              <Badge variant="warning" className="gap-1">
                <LockIcon className="size-3" />
                قفل شده
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1">
                <LockOpenIcon className="size-3" />
                آزاد
              </Badge>
            )}
          </div>
        )
      }
      actions={
        wallet && (
          <Button
            size="sm"
            className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={() => {
              setChargeAmountUsdmicro("1000000");
              setChargeReason("");
              setIsConfirmed(false);
              setIsChargeOpen(true);
            }}
          >
            <CirclePlusIcon className="size-4" />
            {t("features.finance.wallets.chargeBtn", {
              defaultValue: "افزایش اعتبار کیف پول",
            })}
          </Button>
        )
      }
    >
      {wallet && (
        <div className="space-y-6">
          {/* WalletIcon Overview Card */}
          <Card>
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <DollarSignIcon className="size-4 text-primary" />
                {t("features.finance.wallets.overviewTitle", {
                  defaultValue: "اطلاعات موجودی و حساب",
                })}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {/* Balance */}
                <div className="space-y-1 sm:col-span-2">
                  <span className="text-xs text-muted-foreground">
                    {t("features.finance.wallets.balanceMicro", {
                      defaultValue: "موجودی (میکرودلار)",
                    })}
                  </span>
                  <p>
                    <UsdmicroAmount
                      value={wallet.balance_usdmicro}
                      amountClassName="text-foreground text-2xl font-bold"
                    />
                  </p>
                </div>

                {/* UserIcon Link */}
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <UserIcon className="size-3" />
                    {t("features.finance.wallets.owner", {
                      defaultValue: "صاحب کیف پول",
                    })}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/users/${wallet.user_uuid}`}
                      className="font-mono text-sm text-primary hover:underline"
                    >
                      {wallet.user_uuid.slice(0, 8)}…
                      {wallet.user_uuid.slice(-4)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleCopy("user_uuid", wallet.user_uuid)}
                      aria-label="کپی شناسه کاربر"
                      {...iconAnimationProps()}
                      className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {copiedField === "user_uuid" ? (
                        <CheckIcon className="size-3 text-emerald-600" />
                      ) : (
                        <CopyIcon className="size-3" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Created At */}
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarIcon className="size-3" />
                    {t("features.finance.wallets.createdAt", {
                      defaultValue: "تاریخ افتتاح",
                    })}
                  </span>
                  <p className="text-sm text-foreground">
                    {formatDate(wallet.created_at)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transactions for this wallet */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <ReceiptIcon className="size-4 text-primary" />
                {t("features.finance.wallets.txHistory", {
                  defaultValue: "سوابق تراکنش‌های این کیف پول",
                })}
              </h2>
            </div>

            <DataTable
              columns={txColumns}
              data={
                transactionsData?.transactions
                  ? Array.from(transactionsData.transactions)
                  : undefined
              }
              isLoading={isTxPending}
              isError={isTxError}
              emptyMessage={t("features.finance.wallets.noTransactions", {
                defaultValue: "تراکنشی برای این کیف پول ثبت نشده است.",
              })}
              onRetry={() => {
                void refetchTx();
              }}
              keyExtractor={(tx) => tx.transaction_uuid}
            />
          </div>
        </div>
      )}

      {/* Charge Dialog */}
      {wallet && (
        <Dialog open={isChargeOpen} onOpenChange={setIsChargeOpen}>
          <DialogPopup>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
                  <CirclePlusIcon className="size-5" />
                </span>
                <DialogTitle>
                  {t("features.finance.wallets.chargeModalTitle", {
                    defaultValue: "افزایش موجودی کیف پول",
                  })}
                </DialogTitle>
              </div>
              <DialogDescription className="mt-1.5">
                {t("features.finance.wallets.chargeModalDesc", {
                  defaultValue:
                    "شارژ مستقیم کیف پول کاربر به میکرودلار. این عملیات بلافاصله اعمال می‌شود.",
                })}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted-foreground">شناسه کاربر:</span>
                  <span dir="ltr" className="min-w-0 font-mono font-medium break-all">
                    {wallet.user_uuid}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">موجودی فعلی:</span>
                  <UsdmicroAmount
                    value={wallet.balance_usdmicro}
                    hint="inline"
                    amountClassName="text-foreground font-semibold"
                  />
                </div>
              </div>

              {/* Amount Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="charge-amount-detail"
                  className="text-xs font-medium text-foreground"
                >
                  {t("features.finance.wallets.amountLabel", {
                    defaultValue: "مبلغ شارژ (میکرودلار):",
                  })}
                </label>
                <UsdmicroInput
                  id="charge-amount-detail"
                  value={chargeAmountUsdmicro}
                  onValueChange={(v) => setChargeAmountUsdmicro(v)}
                  disabled={isCharging}
                />
                <UsdmicroInputHint value={chargeAmountUsdmicro} />
              </div>

              {/* Reason Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="charge-reason-detail"
                  className="text-xs font-medium text-foreground"
                >
                  {t("features.finance.wallets.reasonLabel", {
                    defaultValue: "علت یا شماره پیگیری (اختیاری):",
                  })}
                </label>
                <Input
                  id="charge-reason-detail"
                  value={chargeReason}
                  onChange={(e) => setChargeReason(e.target.value)}
                  placeholder="مثال: شارژ دستی توسط ادمین..."
                  disabled={isCharging}
                />
              </div>

              {/* Explicit Confirmation Checkbox */}
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3">
                <Checkbox
                  id="confirm-charge-detail"
                  size="sm"
                  checked={isConfirmed}
                  onCheckedChange={(checked) =>
                    setIsConfirmed(Boolean(checked))
                  }
                  className="mt-0.5"
                  disabled={isCharging}
                />
                <label
                  htmlFor="confirm-charge-detail"
                  className="cursor-pointer text-xs leading-relaxed text-amber-900 select-none dark:text-amber-300"
                >
                  {t("features.finance.wallets.confirmCheckbox", {
                    defaultValue:
                      "صحت مبلغ و واریز به این کاربر را بررسی کرده‌ام و آن را تأیید می‌کنم.",
                  })}
                </label>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                disabled={
                  !isConfirmed ||
                  isCharging ||
                  !parseUsdmicro(chargeAmountUsdmicro)
                }
                onClick={handleChargeSubmit}
                className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
              >
                {isCharging && <LoaderCircleIcon className="size-4 animate-spin" />}
                {t("features.finance.wallets.confirmChargeBtn", {
                  defaultValue: "تأیید و افزایش اعتبار",
                })}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isCharging}
                onClick={() => setIsChargeOpen(false)}
              >
                {t("common.cancel", { defaultValue: "انصراف" })}
              </Button>
            </DialogFooter>
          </DialogPopup>
        </Dialog>
      )}
    </DetailPageLayout>
  );
}
