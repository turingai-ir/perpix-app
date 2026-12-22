import { lazy, Suspense, useState, type FC } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Chip } from "@perpix/ui/components/chip";
import { Input } from "@perpix/ui/components/input";
import { Skeleton } from "@perpix/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@perpix/ui/components/table";
import { Typography } from "@perpix/ui/components/typography";
import type {
  SchemaApiTokenResponse,
  SchemaLlmRequestStatusEnum,
} from "@/shared/api";
import {
  ProfileListEmpty,
  ProfileListError,
  ProfileListLoading,
} from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useExchangeRate } from "../hooks/use-exchange-rate";
import { useGatewayDailyUsage } from "../hooks/use-gateway-daily-usage";
import { useGatewayRequests } from "../hooks/use-gateway-requests";
import { formatApiTokenAmount, formatTomanFromUsdmicro } from "../model/limits";
import { CopyButton } from "./copy-button";

const LazyUsageCharts = lazy(() => import("./usage-charts"));
const PAGE_SIZE = 20;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface Props {
  allKeysById: Map<string, SchemaApiTokenResponse>;
}

function statusMeta(status: SchemaLlmRequestStatusEnum): {
  labelKey: string;
  variant: "success" | "tinted" | "outline";
} {
  switch (status) {
    case "SETTLED":
      return {
        labelKey: "pages.developers.usage.statusSettled",
        variant: "success",
      };
    case "RESERVED":
      return {
        labelKey: "pages.developers.usage.statusReserved",
        variant: "tinted",
      };
    default:
      return {
        labelKey: "pages.developers.usage.statusReleased",
        variant: "outline",
      };
  }
}

export const UsageLogPanel: FC<Props> = ({ allKeysById }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [status, setStatus] = useState<SchemaLlmRequestStatusEnum | undefined>(
    undefined,
  );
  const [receiptInput, setReceiptInput] = useState("");
  const [offset, setOffset] = useState(0);

  const trimmedReceipt = receiptInput.trim();
  const isInvalidReceipt =
    trimmedReceipt.length > 0 && !UUID_RE.test(trimmedReceipt);
  const generationUuid =
    trimmedReceipt.length > 0 && !isInvalidReceipt ? trimmedReceipt : undefined;

  const requestsQuery = useGatewayRequests({
    status,
    generationUuid,
    offset,
    limit: PAGE_SIZE,
  });
  const dailyQuery = useGatewayDailyUsage(14);
  const fxQuery = useExchangeRate();
  const irrPerUsd = fxQuery.data?.irr_per_usd;

  const dateTimeFormatter = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "short",
    timeStyle: "short",
  });
  const numFormatter = new Intl.NumberFormat(i18n.language);

  const selectStatus = (next: SchemaLlmRequestStatusEnum | undefined) => {
    setStatus(next);
    setOffset(0);
  };

  if (requestsQuery.isPending) return <ProfileListLoading />;
  if (requestsQuery.isError) {
    return (
      <ProfileListError onRetry={() => void requestsQuery.refetch()} />
    );
  }

  const page = requestsQuery.data;
  const items = page?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Typography variant="title-3" weight="semibold">
          {t("pages.developers.usage.title")}
        </Typography>
        <Typography variant="subhead" tone="muted">
          {t("pages.developers.usage.description")}
        </Typography>
      </div>

      {dailyQuery.data && dailyQuery.data.total_requests > 0 && (
        <Suspense fallback={<Skeleton className="h-56 w-full rounded-card" />}>
          <LazyUsageCharts report={dailyQuery.data} irrPerUsd={irrPerUsd} />
        </Suspense>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              [undefined, "pages.developers.usage.filterStatusAll"],
              ["SETTLED", "pages.developers.usage.statusSettled"],
              ["RESERVED", "pages.developers.usage.statusReserved"],
              ["RELEASED", "pages.developers.usage.statusReleased"],
            ] as const
          ).map(([value, labelKey]) => (
            <Chip
              key={value ?? "all"}
              variant={status === value ? "tinted" : "flat"}
              size="sm"
              onClick={() => selectStatus(value)}
            >
              {t(labelKey)}
            </Chip>
          ))}
        </div>
        <div className="w-full sm:max-w-xs">
          <Input
            dir="ltr"
            aria-label={t("pages.developers.usage.receiptSearchPlaceholder")}
            placeholder={t("pages.developers.usage.receiptSearchPlaceholder")}
            startIcon={<SearchIcon aria-hidden="true" className="size-4" />}
            clearable
            value={receiptInput}
            onChange={(event) => {
              setReceiptInput(event.target.value);
              setOffset(0);
            }}
          />
          {isInvalidReceipt && (
            <Typography variant="caption" tone="muted" className="mt-1">
              {t("pages.developers.usage.receiptSearchHint")}
            </Typography>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <ProfileListEmpty
          title={
            generationUuid
              ? t("pages.developers.usage.receiptNotFound")
              : t("pages.developers.usage.empty")
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3 md:hidden">
            {items.map((item) => {
              const meta = statusMeta(item.status);
              const keyName = item.token_uuid
                ? (allKeysById.get(item.token_uuid)?.name ??
                  t("pages.developers.usage.deletedKey"))
                : "—";
              const tokensText =
                item.input_tokens !== null && item.output_tokens !== null
                  ? `${numFormatter.format(item.input_tokens)} / ${numFormatter.format(item.output_tokens)}`
                  : "—";
              const costUsdmicro =
                item.settled_amount_usdmicro ?? item.cost_usdmicro;
              const toman = formatTomanFromUsdmicro(costUsdmicro, irrPerUsd);
              return (
                <Card
                  key={item.generation_uuid}
                  variant="flat"
                  padding="sm"
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <code
                        dir="ltr"
                        className="block truncate text-footnote font-semibold"
                      >
                        {item.model_name}
                      </code>
                      <Typography variant="caption" tone="muted">
                        {keyName} ·{" "}
                        {dateTimeFormatter.format(new Date(item.created_at))}
                      </Typography>
                    </div>
                    <Badge variant={meta.variant} size="sm">
                      {t(meta.labelKey)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between border-t border-glass-edge-light pt-2 text-footnote">
                    <span className="flex items-center gap-2 text-muted-foreground tabular-nums">
                      <bdi>{tokensText}</bdi>
                      <CopyButton
                        value={item.generation_uuid}
                        label={item.generation_uuid.slice(-8)}
                        copiedLabel={t("pages.developers.usage.copiedReceipt")}
                        variant="ghost"
                        size="xs"
                      />
                    </span>
                    <div className="flex flex-col items-end">
                      <span className="font-semibold tabular-nums">
                        <bdi>
                          {formatApiTokenAmount(costUsdmicro, {
                            maxDecimals: 3,
                          })}
                        </bdi>
                      </span>
                      {toman && (
                        <span className="text-caption text-muted-foreground tabular-nums">
                          {t("pages.developers.pricing.tomanApprox", {
                            amount: toman,
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card
            variant="flat"
            padding="none"
            className="hidden overflow-x-auto md:block"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("pages.developers.usage.colTime")}</TableHead>
                  <TableHead>{t("pages.developers.usage.colModel")}</TableHead>
                  <TableHead>{t("pages.developers.usage.colTokens")}</TableHead>
                  <TableHead>{t("pages.developers.usage.colCost")}</TableHead>
                  <TableHead>{t("pages.developers.usage.colStatus")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => {
                  const meta = statusMeta(item.status);
                  const keyName = item.token_uuid
                    ? (allKeysById.get(item.token_uuid)?.name ??
                      t("pages.developers.usage.deletedKey"))
                    : "—";
                  const tokensText =
                    item.input_tokens !== null && item.output_tokens !== null
                      ? `${numFormatter.format(item.input_tokens)} / ${numFormatter.format(item.output_tokens)}`
                      : "—";
                  const costUsdmicro =
                    item.settled_amount_usdmicro ?? item.cost_usdmicro;
                  const toman = formatTomanFromUsdmicro(
                    costUsdmicro,
                    irrPerUsd,
                  );
                  return (
                    <TableRow key={item.generation_uuid}>
                      <TableCell className="whitespace-nowrap">
                        <div className="text-footnote">
                          {dateTimeFormatter.format(new Date(item.created_at))}
                        </div>
                        <div className="text-caption text-muted-foreground">
                          {keyName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <code dir="ltr" className="text-footnote">
                          {item.model_name}
                        </code>
                        <div className="mt-1">
                          <CopyButton
                            value={item.generation_uuid}
                            label={item.generation_uuid.slice(-8)}
                            copiedLabel={t(
                              "pages.developers.usage.copiedReceipt",
                            )}
                            variant="ghost"
                            size="xs"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        <bdi>{tokensText}</bdi>
                        {item.cache_read_tokens ? (
                          <div className="text-caption text-muted-foreground">
                            {t("pages.developers.usage.cacheNote", {
                              read: numFormatter.format(item.cache_read_tokens),
                            })}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        <div className="font-semibold">
                          <bdi>
                            {formatApiTokenAmount(costUsdmicro, {
                              maxDecimals: 3,
                            })}
                          </bdi>
                        </div>
                        {toman && (
                          <div className="text-caption text-muted-foreground">
                            {t("pages.developers.pricing.tomanApprox", {
                              amount: toman,
                            })}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={meta.variant} size="sm">
                          {t(meta.labelKey)}
                        </Badge>
                        {item.release_reason && (
                          <div className="text-caption text-muted-foreground">
                            {item.release_reason}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={offset === 0}
              onClick={() => setOffset((v) => Math.max(0, v - PAGE_SIZE))}
            >
              <ChevronRightIcon
                aria-hidden="true"
                className="size-4 ltr:rotate-180"
              />
              <span>{t("pages.developers.usage.prev")}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!page?.has_next}
              onClick={() => setOffset((v) => v + PAGE_SIZE)}
            >
              <span>{t("pages.developers.usage.next")}</span>
              <ChevronLeftIcon
                aria-hidden="true"
                className="size-4 ltr:rotate-180"
              />
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
