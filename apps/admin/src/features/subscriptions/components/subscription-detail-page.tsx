import { AREA_HUES } from "@/lib/area-hues";
import { useState } from "react";
import { useParams, Link } from "react-router";
import {
  SparklesIcon,
  UserIcon,
  CalendarIcon,
  ClockIcon,
  CheckIcon,
  CopyIcon,
  BanIcon,
  RotateCcwIcon,
  CircleCheckIcon,
  PackageIcon,
} from "@animateicons/react/lucide";
import { useSubscriptionDetail } from "../hooks/use-subscription-detail";
import { useSubscriptionActions } from "../hooks/use-subscription-actions";
import { DetailPageLayout } from "@/components/custom/detail-page-layout";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@perpix/ui/components/card";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { ConfirmDialog } from "@/components/custom/confirm-dialog";
import { useAppTranslate } from "@/hooks";
import { cn } from "@/lib/utils";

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

export function SubscriptionDetailPage() {
  const { t } = useAppTranslate();
  const { subscriptionUuid = "" } = useParams<{ subscriptionUuid: string }>();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);

  const {
    data: subscription,
    isPending,
    isError,
    error,
    refetch,
  } = useSubscriptionDetail(subscriptionUuid);
  const { deactivateSubscription, isDeactivating } = useSubscriptionActions();

  const handleCopy = (field: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleDeactivate = async () => {
    if (!subscription) return;
    try {
      await deactivateSubscription({
        user_uuid: subscription.user_uuid,
        kind: subscription.kind,
      });
      setIsDeactivateOpen(false);
      void refetch();
    } catch {
      // toast handled in hook
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge size="sm" variant="success">
            <CircleCheckIcon className="size-3" />
            {t("features.subscriptions.statusLabels.active", {
              defaultValue: "فعال",
            })}
          </Badge>
        );
      case "expired":
        return (
          <Badge size="sm" variant="default">
            <ClockIcon className="size-3" />
            {t("features.subscriptions.statusLabels.expired", {
              defaultValue: "منقضی شده",
            })}
          </Badge>
        );
      case "scheduled":
        return (
          <Badge size="sm" variant="warning">
            <CalendarIcon className="size-3" />
            {t("features.subscriptions.statusLabels.scheduled", {
              defaultValue: "زمان‌بندی‌شده",
            })}
          </Badge>
        );
      case "replaced":
        return (
          <Badge size="sm" variant="outline">
            <RotateCcwIcon className="size-3" />
            {t("features.subscriptions.statusLabels.replaced", {
              defaultValue: "جایگزین‌شده",
            })}
          </Badge>
        );
      default:
        return (
          <Badge size="sm" variant="outline">
            {t(`features.subscriptions.statusLabels.${status}`, {
              defaultValue: status,
            })}
          </Badge>
        );
    }
  };

  const [currentTime] = useState(() => Date.now());
  const isExpired = subscription?.expires_at
    ? new Date(subscription.expires_at).getTime() < currentTime
    : false;

  return (
    <>
      <DetailPageLayout
        icon={<SparklesIcon />}
        hue={AREA_HUES.finance}
        breadcrumbs={[
          {
            label: t("features.subscriptions.menuTitle", {
              defaultValue: "اشتراک‌ها",
            }),
            href: "/subscriptions",
          },
          {
            label: subscription?.uuid || subscriptionUuid.slice(0, 8),
          },
        ]}
        title={t("features.subscriptions.detailTitle", {
          defaultValue: "جزئیات اشتراک",
        })}
        subtitle={
          subscription?.plan_name
            ? `${subscription.plan_name}`
            : subscriptionUuid
        }
        isLoading={isPending}
        isError={isError}
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => {
          void refetch();
        }}
        actions={
          subscription?.status === "active" ? (
            <Button
              variant="outline"
              onClick={() => setIsDeactivateOpen(true)}
              className="cursor-pointer gap-2 text-destructive shadow-xs"
            >
              <BanIcon className="size-4" />
              {t("features.subscriptions.actions.deactivate", {
                defaultValue: "غیرفعال‌سازی اشتراک",
              })}
            </Button>
          ) : undefined
        }
      >
        {subscription && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Status & Timing Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <ClockIcon className="size-4 text-primary" />
                    {t("features.subscriptions.cards.timingTitle", {
                      defaultValue: "وضعیت و زمان‌بندی",
                    })}
                  </span>
                  {renderStatusBadge(subscription.status)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    {t("features.subscriptions.fields.uuid", {
                      defaultValue: "شناسه اشتراک (UUID)",
                    })}
                  </span>
                  <div className="flex items-center gap-2">
                    <code className="rounded-sm bg-muted px-2 py-1 font-mono text-footnote break-all text-foreground">
                      {subscription.uuid}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={() => handleCopy("uuid", subscription.uuid)}
                      aria-label="کپی شناسه"
                    >
                      {copiedField === "uuid" ? (
                        <CheckIcon className="text-success" />
                      ) : (
                        <CopyIcon />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-border pt-2 sm:grid-cols-2">
                  <div className="space-y-1">
                    <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                      <CalendarIcon className="size-3" />
                      {t("features.subscriptions.fields.startedAt", {
                        defaultValue: "تاریخ شروع",
                      })}
                    </span>
                    <p className="text-body font-medium text-foreground">
                      {formatDate(subscription.started_at)}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                      <ClockIcon className="size-3" />
                      {t("features.subscriptions.fields.expiresAt", {
                        defaultValue: "تاریخ انقضا",
                      })}
                    </span>
                    <p
                      className={cn(
                        "text-body font-medium",
                        isExpired ? "text-destructive" : "text-foreground",
                      )}
                    >
                      {formatDate(subscription.expires_at)}
                    </p>
                  </div>
                </div>

                <div className="space-y-1 border-t border-border pt-2">
                  <span className="text-footnote text-muted-foreground">
                    {t("features.subscriptions.fields.createdAt", {
                      defaultValue: "تاریخ ثبت در سیستم",
                    })}
                  </span>
                  <p className="text-footnote text-muted-foreground">
                    {formatDate(subscription.created_at)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* UserIcon & Plan Info Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PackageIcon className="size-4 text-primary" />
                  {t("features.subscriptions.cards.userPlanTitle", {
                    defaultValue: "مشخصات کاربر و پلن",
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    <UserIcon className="size-3" />
                    {t("features.subscriptions.fields.user", {
                      defaultValue: "کاربر مشترک",
                    })}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/users/${subscription.user_uuid}`}
                      className="min-w-0 font-mono text-body break-all text-primary hover:underline"
                    >
                      {subscription.user_uuid}
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      type="button"
                      onClick={() =>
                        handleCopy("user_uuid", subscription.user_uuid)
                      }
                      aria-label="کپی شناسه کاربر"
                    >
                      {copiedField === "user_uuid" ? (
                        <CheckIcon className="text-success" />
                      ) : (
                        <CopyIcon />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-1 border-t border-border pt-2">
                  <span className="flex items-center gap-1 text-footnote text-muted-foreground">
                    <SparklesIcon className="size-3" />
                    {t("features.subscriptions.fields.plan", {
                      defaultValue: "پلن اشتراکی",
                    })}
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-body font-bold text-foreground">
                        {subscription.plan_name || "بدون عنوان"}
                      </p>
                      <code className="font-mono text-footnote break-all text-muted-foreground">
                        {subscription.plan_uuid}
                      </code>
                    </div>
                    <Link
                      to="/subscription-plans"
                      className="text-footnote text-primary hover:underline"
                    >
                      مشاهده پلن‌ها
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </DetailPageLayout>

      {/* Deactivate Confirm Dialog */}
      <ConfirmDialog
        open={isDeactivateOpen}
        onOpenChange={setIsDeactivateOpen}
        title={t("features.subscriptions.dialogs.deactivateTitle", {
          defaultValue: "غیرفعال‌سازی اشتراک کاربر",
        })}
        description={t("features.subscriptions.dialogs.deactivateDescription", {
          defaultValue:
            "با غیرفعال‌سازی، دسترسی کاربر به امکانات و مدل‌های این پلن قطع خواهد شد. آیا از این عملیات اطمینان دارید؟",
        })}
        confirmText={t("features.subscriptions.dialogs.deactivateConfirm", {
          defaultValue: "غیرفعال‌سازی اشتراک",
        })}
        variant="destructive"
        isLoading={isDeactivating}
        onConfirm={handleDeactivate}
      />
    </>
  );
}
