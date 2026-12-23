import type { FC } from "react";

import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import type { LimitFieldsState } from "../../hooks/use-limit-fields";

export const LimitFields: FC<{ limits: LimitFieldsState }> = ({ limits }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const invalid = t("pages.profile.apiKeys.invalidLimit");
  const conflict = limits.conflict
    ? t("pages.profile.apiKeys.dailyAboveMonthly")
    : undefined;
  const shared = {
    dir: "ltr",
    inputMode: "numeric",
    autoComplete: "off",
    disabled: limits.isPending,
    className: "text-start tabular-nums",
  } as const;

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          {...shared}
          label={t("pages.developers.limits.daily", { unit: limits.unit })}
          value={limits.dailyText}
          error={limits.daily === null || limits.conflict}
          errorText={limits.daily === null ? invalid : conflict}
          onChange={(event) => limits.setDaily(event.target.value)}
        />
        <Input
          {...shared}
          label={t("pages.developers.limits.monthly", { unit: limits.unit })}
          value={limits.monthlyText}
          error={limits.monthly === null}
          errorText={limits.monthly === null ? invalid : undefined}
          onChange={(event) => limits.setMonthly(event.target.value)}
        />
      </div>
      <Typography variant="caption" tone="muted">
        {t("pages.developers.limits.hint")}
      </Typography>
    </div>
  );
};
