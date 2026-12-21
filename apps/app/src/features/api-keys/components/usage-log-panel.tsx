import { useState, type FC } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Chip } from "@perpix/ui/components/chip";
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
import { useGatewayRequests } from "../hooks/use-gateway-requests";
import { formatApiTokenAmount } from "../model/limits";

const PAGE_SIZE = 20;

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
  const [offset, setOffset] = useState(0);

  const requestsQuery = useGatewayRequests({
    status,
    offset,
    limit: PAGE_SIZE,
  });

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

      {items.length === 0 ? (
        <ProfileListEmpty title={t("pages.developers.usage.empty")} />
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
                    <span className="text-muted-foreground tabular-nums">
                      <bdi>{tokensText}</bdi>
                    </span>
                    <span className="font-semibold tabular-nums">
                      <bdi>
                        {formatApiTokenAmount(
                          item.settled_amount_usdmicro ?? item.cost_usdmicro,
                          { maxDecimals: 3 },
                        )}
                      </bdi>
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card variant="flat" padding="none" className="hidden overflow-x-auto md:block">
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
                      <TableCell className="font-semibold tabular-nums">
                        <bdi>
                          {formatApiTokenAmount(
                            item.settled_amount_usdmicro ?? item.cost_usdmicro,
                            { maxDecimals: 3 },
                          )}
                        </bdi>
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
