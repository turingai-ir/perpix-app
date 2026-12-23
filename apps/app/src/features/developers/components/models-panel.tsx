import type { FC } from "react";
import { useNavigate } from "react-router";
import { ArrowUpLeftIcon, CpuIcon } from "@animateicons/react/lucide";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import {
  ProfileListEmpty,
  ProfileListError,
  ProfileListLoading,
} from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { SchemaLlmProtocolEnum } from "@/shared/api";
import { useExchangeRate } from "../hooks/use-exchange-rate";
import { useGatewayModels } from "../hooks/use-gateway-models";
import { formatRatePerMillion, formatTomanFromUsdmicro } from "../model/limits";
import { CopyButton } from "./copy-button";

function protocolLabelKey(protocol: SchemaLlmProtocolEnum): string {
  switch (protocol) {
    case "anthropic_messages":
      return "pages.developers.models.protocolAnthropic";
    default:
      return "pages.developers.models.protocolOpenaiChat";
  }
}

interface ModelsPanelProps {
  onSelectModel?: (modelName: string) => void;
}

export const ModelsPanel: FC<ModelsPanelProps> = ({ onSelectModel }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const navigate = useNavigate();
  const modelsQuery = useGatewayModels();
  const fxQuery = useExchangeRate();
  const irrPerUsd = fxQuery.data?.irr_per_usd;
  const fxDate = fxQuery.data?.date
    ? new Intl.DateTimeFormat(i18n.language, {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(fxQuery.data.date))
    : null;
  const rateToman = irrPerUsd
    ? new Intl.NumberFormat(i18n.language).format(Math.round(irrPerUsd / 10))
    : null;

  if (modelsQuery.isPending) return <ProfileListLoading />;
  if (modelsQuery.isError) {
    return <ProfileListError onRetry={() => void modelsQuery.refetch()} />;
  }
  const models = modelsQuery.data ?? [];
  if (models.length === 0) {
    return <ProfileListEmpty title={t("pages.developers.models.empty")} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <Typography variant="title-3" weight="semibold">
            {t("pages.developers.models.title")}
          </Typography>
          <Typography variant="subhead" tone="muted">
            {t("pages.developers.models.description")}
          </Typography>
        </div>
        {rateToman && fxDate && (
          <Badge variant="outline" size="sm" className="tabular-nums">
            {t("pages.developers.pricing.fxBadge", {
              rate: rateToman,
              date: fxDate,
            })}
          </Badge>
        )}
      </div>
      <Alert variant="info" surface="solid">
        <AlertDescription>
          {t("pages.developers.models.tokenNote")}
        </AlertDescription>
      </Alert>
      <div className="grid gap-3 md:grid-cols-2">
        {models.map((model) => {
          const modelId = model.public_id ?? model.name;
          return (
            <Card
              key={model.name}
              variant="flat"
              padding="default"
              className="flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary/10 text-primary">
                    <CpuIcon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <Typography variant="headline" weight="semibold" truncate>
                      {model.display_name || model.name}
                    </Typography>
                    <code
                      dir="ltr"
                      className="block truncate text-caption text-muted-foreground select-all"
                    >
                      {modelId}
                    </code>
                  </div>
                </div>
                <CopyButton
                  value={modelId}
                  label={t("pages.developers.models.copyId")}
                  copiedLabel={t("pages.developers.models.copiedId")}
                  variant="ghost"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {model.protocols.map((protocol) => (
                  <Badge key={protocol} variant="outline" size="sm">
                    {t(protocolLabelKey(protocol))}
                  </Badge>
                ))}
                {model.failover_available && (
                  <Badge variant="tinted" size="sm">
                    {t("pages.developers.models.failover")}
                  </Badge>
                )}
                {model.supports_prompt_cache && (
                  <Badge variant="outline" size="sm">
                    {t("pages.developers.models.cache")}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-glass-edge-light pt-3 sm:grid-cols-4">
                <div>
                  <Typography variant="caption" tone="muted">
                    {t("pages.developers.models.input")}
                  </Typography>
                  <Typography variant="subhead" weight="semibold" numeric>
                    <bdi>
                      {formatRatePerMillion(model.customer_pricing.input)}
                    </bdi>
                  </Typography>
                  {irrPerUsd && (
                    <Typography variant="caption" tone="muted" numeric>
                      {t("pages.developers.pricing.tomanApprox", {
                        amount:
                          formatTomanFromUsdmicro(
                            model.customer_pricing.input,
                            irrPerUsd,
                          ) ?? "—",
                      })}
                    </Typography>
                  )}
                </div>
                <div>
                  <Typography variant="caption" tone="muted">
                    {t("pages.developers.models.output")}
                  </Typography>
                  <Typography variant="subhead" weight="semibold" numeric>
                    <bdi>
                      {formatRatePerMillion(model.customer_pricing.output)}
                    </bdi>
                  </Typography>
                  {irrPerUsd && (
                    <Typography variant="caption" tone="muted" numeric>
                      {t("pages.developers.pricing.tomanApprox", {
                        amount:
                          formatTomanFromUsdmicro(
                            model.customer_pricing.output,
                            irrPerUsd,
                          ) ?? "—",
                      })}
                    </Typography>
                  )}
                </div>
                {model.customer_pricing.cache_read != null && (
                  <div>
                    <Typography variant="caption" tone="muted">
                      {t("pages.developers.models.cacheRead")}
                    </Typography>
                    <Typography variant="subhead" numeric>
                      <bdi>
                        {formatRatePerMillion(
                          model.customer_pricing.cache_read,
                        )}
                      </bdi>
                    </Typography>
                    {irrPerUsd && (
                      <Typography variant="caption" tone="muted" numeric>
                        {t("pages.developers.pricing.tomanApprox", {
                          amount:
                            formatTomanFromUsdmicro(
                              model.customer_pricing.cache_read,
                              irrPerUsd,
                            ) ?? "—",
                        })}
                      </Typography>
                    )}
                  </div>
                )}
                {model.customer_pricing.cache_creation != null && (
                  <div>
                    <Typography variant="caption" tone="muted">
                      {t("pages.developers.models.cacheCreate")}
                    </Typography>
                    <Typography variant="subhead" numeric>
                      <bdi>
                        {formatRatePerMillion(
                          model.customer_pricing.cache_creation,
                        )}
                      </bdi>
                    </Typography>
                    {irrPerUsd && (
                      <Typography variant="caption" tone="muted" numeric>
                        {t("pages.developers.pricing.tomanApprox", {
                          amount:
                            formatTomanFromUsdmicro(
                              model.customer_pricing.cache_creation,
                              irrPerUsd,
                            ) ?? "—",
                        })}
                      </Typography>
                    )}
                  </div>
                )}
              </div>
              {model.customer_pricing.long_context &&
                model.customer_pricing.long_context_above != null && (
                  <Typography variant="caption" tone="muted">
                    {t("pages.developers.models.longContext", {
                      above:
                        model.customer_pricing.long_context_above.toLocaleString(
                          "fa-IR",
                        ),
                      input: formatRatePerMillion(
                        model.customer_pricing.long_context.input,
                      ),
                      output: formatRatePerMillion(
                        model.customer_pricing.long_context.output,
                      ),
                    })}
                  </Typography>
                )}

              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (onSelectModel) {
                      onSelectModel(modelId);
                      return;
                    }
                    void navigate(
                      `${APP_ROUTES_KEY.developers.connect.root.path}?model=${encodeURIComponent(modelId)}`,
                    );
                  }}
                >
                  <span>{t("pages.developers.models.useInQuickstart")}</span>
                  <ArrowUpLeftIcon aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
