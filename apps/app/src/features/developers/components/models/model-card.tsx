import type { FC } from "react";
import { Link } from "react-router";

import { Badge } from "@perpix/ui/components/badge";
import { buttonVariants } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import type { SchemaLlmPublicModelResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMoney } from "../../hooks/use-money";
import { CopyButton } from "../copy-button";
import { ModelPrices } from "./model-prices";

interface Props {
  model: SchemaLlmPublicModelResponse;
  /** Where to connect a tool with this model; left out when there is no other model to choose from. */
  connectPath?: string;
}

function savingsPercent(
  customer: SchemaLlmPublicModelResponse["customer_pricing"],
  official: SchemaLlmPublicModelResponse["official_pricing"],
): number | null {
  if (!official) return null;
  const pct = (actual: number, list: number) =>
    list > actual ? Math.floor(((list - actual) / list) * 100) : 0;
  const discount = Math.min(
    pct(customer.input, official.input),
    pct(customer.output, official.output),
  );
  return discount > 0 ? discount : null;
}

export const ModelCard: FC<Props> = ({ model, connectPath }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const money = useMoney();
  const { long_context: long, long_context_above: above } =
    model.customer_pricing;
  const discount = savingsPercent(
    model.customer_pricing,
    model.official_pricing,
  );
  const numberFormat = new Intl.NumberFormat(i18n.language);

  return (
    <Card
      variant="flat"
      data-model={model.public_id}
      className="flex h-full flex-col gap-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="headline" weight="semibold" render={<h4 />}>
              {model.display_name || model.public_id}
            </Typography>
            {discount != null && (
              <Badge variant="tinted" size="sm">
                {t("pages.developers.models.cheaperBadge", {
                  percent: numberFormat.format(discount),
                })}
              </Badge>
            )}
            {model.failover_available && (
              <Badge variant="tinted" size="sm">
                {t("pages.developers.models.failover")}
              </Badge>
            )}
          </div>
          <code
            dir="ltr"
            className="mt-1 block truncate text-caption text-muted-foreground select-all"
          >
            {model.public_id}
          </code>
        </div>
        <CopyButton
          value={model.public_id}
          label={t("pages.developers.models.copyId")}
          copiedLabel={t("pages.developers.models.copiedId")}
          variant="ghost"
        />
      </div>
      <ModelPrices
        pricing={model.customer_pricing}
        officialPricing={model.official_pricing}
      />
      {model.failover_pricing && (
        <Typography
          variant="caption"
          tone="muted"
          className="rounded-control bg-muted/40 p-2 leading-relaxed"
        >
          {t("pages.developers.models.failoverPrice", {
            input: money.formatPrimary(model.failover_pricing.input),
            output: money.formatPrimary(model.failover_pricing.output),
          })}
        </Typography>
      )}
      {long && above != null && (
        <Typography
          variant="caption"
          tone="muted"
          className="rounded-control bg-muted/40 p-2 leading-relaxed"
        >
          {t("pages.developers.models.longContext", {
            above: numberFormat.format(above),
            input: money.formatPrimary(long.input),
            output: money.formatPrimary(long.output),
          })}
        </Typography>
      )}
      {connectPath && (
        <Link
          to={connectPath}
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "mt-auto w-full sm:w-auto sm:self-end",
          })}
        >
          {t("pages.developers.models.connect")}
        </Link>
      )}
    </Card>
  );
};
