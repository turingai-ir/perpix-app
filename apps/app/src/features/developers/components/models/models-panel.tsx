import type { FC } from "react";

import { Badge } from "@perpix/ui/components/badge";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import {
  ProfileListEmpty,
  ProfileListError,
  ProfileListLoading,
} from "@/shared/components/finance";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useExchangeRate } from "../../hooks/use-exchange-rate";
import { useGatewayModels } from "../../hooks/use-gateway-models";
import { useMemberPath } from "../../hooks/use-member-path";
import { ModelCard } from "./model-card";

const RateNote: FC = () => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const rate = useExchangeRate().data;
  if (!rate?.irr_per_usd) return null;
  return (
    <Badge variant="outline" size="sm" className="self-start tabular-nums">
      {t("pages.developers.pricing.fxBadge", {
        rate: new Intl.NumberFormat(i18n.language).format(
          Math.round(rate.irr_per_usd / 10),
        ),
        date: new Intl.DateTimeFormat(i18n.language, {
          dateStyle: "short",
          timeStyle: "short",
        }).format(new Date(rate.date)),
      })}
    </Badge>
  );
};

export const ModelsPanel: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { memberPath } = useMemberPath();
  const query = useGatewayModels();
  if (query.isPending) return <ProfileListLoading />;
  if (query.isError) {
    return <ProfileListError onRetry={() => void query.refetch()} />;
  }
  const models = query.data ?? [];
  if (models.length === 0) {
    return <ProfileListEmpty title={t("pages.developers.models.empty")} />;
  }
  const hasChoice = models.length > 1;

  return (
    <div className="flex flex-col gap-block">
      <div className="flex flex-col gap-2">
        <Typography variant="title-3" weight="semibold" render={<h3 />}>
          {t("pages.developers.models.title")}
        </Typography>
        <Typography variant="subhead" tone="muted">
          {t("pages.developers.models.description")}
        </Typography>
        <RateNote />
      </div>
      <ul className={hasChoice ? "grid gap-4 md:grid-cols-2" : "max-w-xl"}>
        {models.map((model) => (
          <li key={model.name}>
            <ModelCard
              model={model}
              connectPath={
                hasChoice
                  ? memberPath(
                      `${APP_ROUTES_KEY.developers.connect.root.path}?model=${encodeURIComponent(model.public_id)}`,
                    )
                  : undefined
              }
            />
          </li>
        ))}
      </ul>
    </div>
  );
};
