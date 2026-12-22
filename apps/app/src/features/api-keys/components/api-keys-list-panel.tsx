import { useMemo, useState, type FC } from "react";
import { Link } from "react-router";
import { KeyIcon, PlusIcon, SearchIcon } from "@animateicons/react/lucide";

import { Alert, AlertAction, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Chip } from "@perpix/ui/components/chip";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import {
  ProfileListError,
  ProfileListLoading,
} from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { ApiKeyItem } from "../hooks/use-api-keys";
import { ApiKeyCard } from "./api-key-card";

type SortMode = "newest" | "spend" | "expiry";

const SUPPORTED_TOOLS = [
  "Claude Code",
  "Codex CLI",
  "Cursor",
  "Cline",
  "opencode",
  "OpenAI / Anthropic SDK",
];

interface Props {
  items: ApiKeyItem[];
  now: number;
  activeCount: number;
  maxKeys: number;
  isLoading: boolean;
  isError: boolean;
  isUsageError: boolean;
  onRefresh: () => void;
  onRetryUsage: () => void;
  onCreateKey: () => void;
  onEditKey: (item: ApiKeyItem) => void;
  onRevokeKey: (item: ApiKeyItem) => void;
}

export const ApiKeysListPanel: FC<Props> = ({
  items,
  now,
  activeCount,
  maxKeys,
  isLoading,
  isError,
  isUsageError,
  onRefresh,
  onRetryUsage,
  onCreateKey,
  onEditKey,
  onRevokeKey,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("newest");

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = normalized
      ? items.filter((k) => k.name.toLowerCase().includes(normalized))
      : items;
    return [...filtered].sort((a, b) => {
      if (sort === "spend") return (b.month ?? -1) - (a.month ?? -1);
      if (sort === "expiry") {
        return Date.parse(a.expires_at) - Date.parse(b.expires_at);
      }
      return Date.parse(b.created_at) - Date.parse(a.created_at);
    });
  }, [items, query, sort]);

  if (isLoading) return <ProfileListLoading />;
  if (isError) return <ProfileListError onRetry={onRefresh} />;

  if (items.length === 0) {
    return (
      <Card
        variant="flat"
        padding="lg"
        className="flex flex-col items-center gap-4 text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-control bg-primary/10 text-primary">
          <KeyIcon aria-hidden="true" className="size-6" />
        </span>
        <div className="flex max-w-md flex-col gap-2">
          <Typography variant="title-2" weight="semibold">
            {t("pages.developers.empty.title")}
          </Typography>
          <Typography variant="subhead" tone="muted">
            {t("pages.developers.empty.description")}
          </Typography>
        </div>
        <div className="flex max-w-lg flex-wrap justify-center gap-2">
          {SUPPORTED_TOOLS.map((tool) => (
            <Chip key={tool} variant="flat" size="sm">
              {tool}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Button variant="tinted" onClick={onCreateKey}>
            <PlusIcon aria-hidden="true" className="size-4" />
            <span>{t("pages.developers.empty.cta")}</span>
          </Button>
          <Button
            variant="outline"
            render={<Link to={APP_ROUTES_KEY.developers.models.path} />}
          >
            {t("pages.developers.empty.viewModels")}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Typography variant="footnote" tone="muted">
        {t("pages.developers.keys.manageHint")}
      </Typography>
      {activeCount >= maxKeys && (
        <Alert variant="warning" surface="solid">
          <AlertDescription>
            {t("pages.developers.keys.capReachedHint")}
          </AlertDescription>
        </Alert>
      )}
      {isUsageError && (
        <Alert variant="warning" surface="solid" role="alert">
          <AlertDescription>
            {t("pages.profile.apiKeys.usageFailed")}
          </AlertDescription>
          <AlertAction>
            <Button variant="outline" size="sm" onClick={onRetryUsage}>
              {t("pages.profile.apiKeys.retryUsage")}
            </Button>
          </AlertAction>
        </Alert>
      )}
      {items.length > 4 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-xs">
            <Input
              aria-label={t("pages.developers.keys.searchPlaceholder")}
              placeholder={t("pages.developers.keys.searchPlaceholder")}
              startIcon={<SearchIcon aria-hidden="true" className="size-4" />}
              clearable
              value={query}
              onClear={() => setQuery("")}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["newest", "pages.developers.keys.sortNewest"],
                ["spend", "pages.developers.keys.sortSpend"],
                ["expiry", "pages.developers.keys.sortExpiry"],
              ] as const
            ).map(([mode, labelKey]) => (
              <Chip
                key={mode}
                variant={sort === mode ? "tinted" : "flat"}
                size="sm"
                onClick={() => setSort(mode)}
              >
                {t(labelKey)}
              </Chip>
            ))}
          </div>
        </div>
      )}
      {visibleItems.length === 0 ? (
        <Card variant="flat" padding="default" className="text-center">
          <Typography variant="subhead" tone="muted">
            {t("pages.developers.keys.noMatch")}
          </Typography>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visibleItems.map((apiKey) => (
            <ApiKeyCard
              key={apiKey.uuid}
              apiKey={apiKey}
              now={now}
              onEdit={onEditKey}
              onRevoke={onRevokeKey}
            />
          ))}
        </div>
      )}
    </div>
  );
};
