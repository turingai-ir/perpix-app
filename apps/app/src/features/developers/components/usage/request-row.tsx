import type { FC } from "react";

import { Badge } from "@perpix/ui/components/badge";
import type { SchemaLlmRequestLogResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMoney } from "../../hooks/use-money";
import { CopyButton } from "../copy-button";

const STATUS_BADGES = {
  SETTLED: "success",
  RESERVED: "tinted",
  RELEASED: "outline",
} as const;

export const RequestRow: FC<{
  request: SchemaLlmRequestLogResponse;
  keyName: string;
  modelLabel: string;
}> = ({ request, keyName, modelLabel }) => {
  const { t, i18n } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const money = useMoney();
  const number = new Intl.NumberFormat(i18n.language);
  const time = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "short",
    timeStyle: "short",
  });

  return (
    <li
      data-request={request.generation_uuid}
      className="flex flex-col gap-2 py-3"
    >
      <div className="flex items-center justify-between gap-3">
        <bdi className="min-w-0 truncate text-subhead font-semibold">
          {modelLabel}
        </bdi>
        <div className="flex shrink-0 flex-col items-end tabular-nums">
          <span className="text-subhead font-semibold">
            {request.status === "SETTLED"
              ? money.formatPrimary(request.settled_amount_usdmicro)
              : "—"}
          </span>
          {request.status === "SETTLED" &&
            money.formatSecondary(request.settled_amount_usdmicro) && (
              <span className="text-caption text-muted-foreground">
                {money.formatSecondary(request.settled_amount_usdmicro)}
              </span>
            )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-muted-foreground tabular-nums">
        <Badge variant={STATUS_BADGES[request.status]} size="sm">
          {t(`pages.developers.usage.statuses.${request.status}`)}
        </Badge>
        <span>{keyName}</span>
        <span>{time.format(new Date(request.created_at))}</span>
        {request.input_tokens !== null && request.output_tokens !== null && (
          <span>
            {t("pages.developers.usage.tokens", {
              input: number.format(request.input_tokens),
              output: number.format(request.output_tokens),
            })}
          </span>
        )}
        {Boolean(request.cache_read_tokens) && (
          <span>
            {t("pages.developers.usage.cacheNote", {
              read: number.format(request.cache_read_tokens ?? 0),
            })}
          </span>
        )}
        <CopyButton
          value={request.generation_uuid}
          label={request.generation_uuid.slice(-8)}
          copiedLabel={t("pages.developers.usage.copiedReceipt")}
          variant="ghost"
          size="xs"
        />
      </div>
    </li>
  );
};
