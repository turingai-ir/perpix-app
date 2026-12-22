import type { FC } from "react";
import { ClockIcon, PencilIcon, Trash2Icon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Progress } from "@perpix/ui/components/progress";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { ApiKeyItem } from "../hooks/use-api-keys";
import { formatApiTokenAmount } from "../model/limits";

const EXPIRING_SOON_MS = 30 * 24 * 60 * 60 * 1000;

function Spend({
  label,
  spent,
  limit,
}: {
  label: string;
  spent: number | null;
  limit?: number | null;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const ratio = limit && spent !== null ? spent / limit : 0;
  const reached = Boolean(limit && spent !== null && spent >= limit);
  const nearLimit = Boolean(limit && spent !== null && !reached && ratio >= 0.8);
  const remaining =
    limit && spent !== null ? Math.max(0, limit - spent) : null;

  let progressVariant: "tinted" | "warning" | "destructive" = "tinted";
  if (reached) progressVariant = "destructive";
  else if (nearLimit) progressVariant = "warning";

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <Typography variant="footnote" tone="muted">
          {label}
        </Typography>
        {reached && (
          <Badge variant="destructive" size="sm">
            {t("pages.profile.apiKeys.limitReached")}
          </Badge>
        )}
        {nearLimit && (
          <Badge variant="outline" size="sm">
            {t("pages.profile.apiKeys.nearLimit")}
          </Badge>
        )}
      </div>
      <Typography variant="subhead" weight="semibold" numeric>
        <bdi>{formatApiTokenAmount(spent)}</bdi>
        <span className="mx-1.5 text-muted-foreground font-normal">/</span>
        <bdi>
          {limit
            ? formatApiTokenAmount(limit)
            : t("pages.profile.apiKeys.unlimited")}
        </bdi>
      </Typography>
      {limit && spent !== null ? (
        <>
          <Progress
            aria-label={label}
            aria-valuetext={`${formatApiTokenAmount(spent)} / ${formatApiTokenAmount(limit)}`}
            size="sm"
            variant={progressVariant}
            max={limit}
            value={Math.min(spent, limit)}
          />
          {remaining !== null && (
            <Typography variant="caption" tone="muted" numeric>
              {t("pages.profile.apiKeys.remaining", {
                amount: formatApiTokenAmount(remaining),
              })}
            </Typography>
          )}
        </>
      ) : null}
    </div>
  );
}

function scopeBadgeKeys(scopes: readonly string[]): string[] {
  const keys: string[] = [];
  if (scopes.includes("llm_gateway:write")) {
    keys.push("pages.developers.scopes.badgeLlm");
  }
  if (scopes.some((s) => s.startsWith("studio:"))) {
    keys.push("pages.developers.scopes.badgeStudio");
  }
  if (scopes.some((s) => s.startsWith("ai_task:"))) {
    keys.push("pages.developers.scopes.badgeAiTask");
  }
  if (scopes.some((s) => s.startsWith("file_manager:"))) {
    keys.push("pages.developers.scopes.badgeFiles");
  }
  if (scopes.includes("ai_registry:read")) {
    keys.push("pages.developers.scopes.badgeRegistry");
  }
  return keys;
}

export const ApiKeyCard: FC<{
  apiKey: ApiKeyItem;
  now: number;
  onEdit: (apiKey: ApiKeyItem) => void;
  onRevoke: (apiKey: ApiKeyItem) => void;
}> = ({ apiKey, now, onEdit, onRevoke }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const formatter = new Intl.DateTimeFormat(i18n.language);
  const dateTimeFormatter = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "short",
    timeStyle: "short",
  });
  const created = formatter.format(new Date(apiKey.created_at));
  const expiresAtMs = Date.parse(apiKey.expires_at);
  const expires = formatter.format(new Date(expiresAtMs));
  const expiringSoon = expiresAtMs - now <= EXPIRING_SOON_MS;
  const lastUsed = apiKey.last_used_at
    ? t("pages.profile.apiKeys.lastUsed", {
        date: dateTimeFormatter.format(new Date(apiKey.last_used_at)),
      })
    : t("pages.profile.apiKeys.neverUsed");

  return (
    <Card
      variant="flat"
      padding="default"
      className="flex flex-col gap-4"
      data-api-key={apiKey.uuid}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <Typography
              variant="headline"
              weight="semibold"
              className="break-words"
            >
              {apiKey.name}
            </Typography>
            {apiKey.key_last4 && (
              <code
                dir="ltr"
                className="rounded-control bg-muted px-2 py-0.5 text-caption text-muted-foreground"
              >
                {t("pages.profile.apiKeys.keyTail", {
                  last4: apiKey.key_last4,
                })}
              </code>
            )}
            {expiringSoon && (
              <Badge variant="outline" size="sm" className="gap-1">
                <ClockIcon aria-hidden="true" className="size-3" />
                {t("pages.profile.apiKeys.expiringSoon")}
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {scopeBadgeKeys(apiKey.scopes).map((key) => (
              <Badge key={key} variant="outline" size="sm">
                {t(key)}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5">
            <Typography variant="caption" tone="muted">
              {t("pages.profile.apiKeys.createdAt", { date: created })}
            </Typography>
            <Typography variant="caption" tone="muted">
              {t("pages.profile.apiKeys.expires", { date: expires })}
            </Typography>
            <Typography variant="caption" tone="muted">
              {lastUsed}
            </Typography>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(apiKey)}
            aria-label={`${t("pages.profile.apiKeys.edit")} ${apiKey.name}`}
          >
            <PencilIcon aria-hidden="true" className="size-4" />
            <span>{t("pages.profile.apiKeys.edit")}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRevoke(apiKey)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2Icon aria-hidden="true" className="size-4" />
            <span>{t("pages.profile.apiKeys.revoke")}</span>
          </Button>
        </div>
      </div>
      <div className="grid gap-4 border-t border-glass-edge-light pt-3 sm:grid-cols-2">
        <Spend
          label={t("pages.profile.apiKeys.today")}
          spent={apiKey.today}
          limit={apiKey.daily_limit_usdmicro}
        />
        <Spend
          label={t("pages.profile.apiKeys.month")}
          spent={apiKey.month}
          limit={apiKey.monthly_limit_usdmicro}
        />
      </div>
    </Card>
  );
};
