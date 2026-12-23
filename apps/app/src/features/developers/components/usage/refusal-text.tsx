import { type FC, Fragment } from "react";

import { Typography } from "@perpix/ui/components/typography";
import type { SchemaLlmUserRefusalResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { timeAgo } from "../../model/connection";

interface Props {
  refusal: SchemaLlmUserRefusalResponse;
  now: number;
  /** Left out where the connection is already known. */
  keyName?: string;
}

/** Why requests were refused, how often and what helps. */
export const RefusalText: FC<Props> = ({ refusal, now, keyName }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const facts = [
    keyName,
    t("pages.developers.usage.times", {
      count: new Intl.NumberFormat(i18n.language).format(refusal.count),
    }),
    t("pages.developers.usage.lastTime", {
      time: timeAgo(refusal.last_at, now, i18n.language),
    }),
  ];

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <Typography variant="subhead" weight="semibold">
        {t(`pages.developers.usage.reasons.${refusal.reason}.title`)}
      </Typography>
      <Typography variant="footnote" tone="muted">
        {t(`pages.developers.usage.reasons.${refusal.reason}.help`)}
      </Typography>
      {refusal.reason === "model_not_found" && refusal.last_model_name && (
        <code dir="ltr" className="self-start text-caption break-all">
          {refusal.last_model_name}
        </code>
      )}
      <Typography variant="caption" tone="muted" numeric>
        {/* Isolated, or a number would join a Latin key name and swap places with it. */}
        {facts.map(
          (fact, index) =>
            fact && (
              <Fragment key={fact}>
                {index > 0 && facts[index - 1] && " · "}
                <bdi>{fact}</bdi>
              </Fragment>
            ),
        )}
      </Typography>
    </div>
  );
};
