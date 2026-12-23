import type { FC } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@perpix/ui/components/accordion";
import { Chip } from "@perpix/ui/components/chip";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMoney } from "../../hooks/use-money";
import {
  type ConnectionSettings,
  DAILY_CAP_OPTIONS,
  type DailyCap,
} from "../../model/connect-defaults";
import { KEY_EXPIRY_OPTIONS } from "../../model/presets";

interface Props {
  settings: ConnectionSettings;
  onChange: (settings: ConnectionSettings) => void;
  modelIds: readonly string[];
  model: string;
  onModelChange: (model: string) => void;
}

/** The daily cap stays in sight, because it can stop an agent mid-task; the rest is folded away. */
export const ConnectSettings: FC<Props> = ({
  settings,
  onChange,
  modelIds,
  model,
  onModelChange,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const money = useMoney();

  const capLabel = (cap: DailyCap) =>
    cap === null ? t("pages.profile.apiKeys.unlimited") : money.format(cap);

  return (
    <div className="flex flex-col gap-block">
      <fieldset className="flex flex-col gap-group">
        <legend className="mb-2 text-footnote font-medium">
          {t("pages.developers.connect.dailyCap")}
        </legend>
        <div className="flex flex-wrap gap-2">
          {DAILY_CAP_OPTIONS.map((cap) => (
            <Chip
              key={cap ?? "none"}
              variant={settings.dailyCap === cap ? "tinted" : "flat"}
              aria-pressed={settings.dailyCap === cap}
              size="sm"
              onClick={() => onChange({ ...settings, dailyCap: cap })}
            >
              {capLabel(cap)}
            </Chip>
          ))}
        </div>
        <Typography variant="caption" tone="muted">
          {t("pages.developers.connect.dailyCapHint")}
        </Typography>
      </fieldset>

      <Accordion variant="plain">
        <AccordionItem value="more">
          <AccordionTrigger>
            {t("pages.developers.connect.moreSettings")}
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-block py-2">
              <Input
                label={t("pages.profile.apiKeys.name")}
                autoComplete="off"
                maxLength={100}
                value={settings.name}
                onChange={(event) =>
                  onChange({ ...settings, name: event.target.value })
                }
              />
              <fieldset>
                <legend className="mb-2 text-footnote font-medium">
                  {t("pages.profile.apiKeys.expiryLabel")}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {KEY_EXPIRY_OPTIONS.map((days) => (
                    <Chip
                      key={days}
                      variant={
                        settings.expiresInDays === days ? "tinted" : "flat"
                      }
                      aria-pressed={settings.expiresInDays === days}
                      size="sm"
                      onClick={() =>
                        onChange({ ...settings, expiresInDays: days })
                      }
                    >
                      {t("pages.profile.apiKeys.expiryOption", { days })}
                    </Chip>
                  ))}
                </div>
              </fieldset>
              {modelIds.length > 1 && (
                <fieldset>
                  <legend className="mb-2 text-footnote font-medium">
                    {t("pages.developers.quickstart.modelPickerLabel")}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {modelIds.map((id) => (
                      <Chip
                        key={id}
                        dir="ltr"
                        variant={id === model ? "tinted" : "flat"}
                        aria-pressed={id === model}
                        size="sm"
                        onClick={() => onModelChange(id)}
                      >
                        {id}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};
