import { CheckIcon, ClapperboardIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { type SchemaSubscriptionPlanResponse } from "@/shared/api";
import { APP_I18_KEYS } from "@/shared/i18n";
import { exportLimits } from "../model/export-limits";
import { studioBenefits } from "../model/studio-benefits";

/** The studio part of a plan card: that the plan opens the studio, and what it allows for subtitles. */
export function PricingPlanStudio({
  plan,
}: {
  plan: SchemaSubscriptionPlanResponse;
}) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const benefits = studioBenefits(plan);
  if (!benefits) return null;
  const { subtitleLimits } = benefits;
  const video = exportLimits(plan);
  const videoLines = [
    video.maxSeconds === null
      ? t("features.pricing.studio.exportAnyLength")
      : t("features.pricing.studio.exportMinutes", {
          value: Math.ceil(video.maxSeconds / 60).toLocaleString("fa-IR"),
        }),
    video.perDay === null
      ? t("features.pricing.studio.exportAnyCount")
      : t("features.pricing.studio.exportCount", {
          value: video.perDay.toLocaleString("fa-IR"),
        }),
  ];

  return (
    <section className="flex flex-col gap-2 text-sm leading-relaxed">
      <h4 className="m-0 flex items-center gap-2.5 text-sm font-semibold text-foreground/90">
        <ClapperboardIcon className="size-4 text-primary" aria-hidden />
        {t("features.pricing.studio.title")}
      </h4>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {videoLines.map((line) => (
          <li key={line} className="flex items-start gap-2.5">
            <CheckIcon
              className="mt-1 size-4 flex-none text-primary"
              aria-hidden
            />
            {line}
          </li>
        ))}
      </ul>
      {subtitleLimits ? (
        <>
          <p className="m-0 text-muted-foreground">
            {t(
              subtitleLimits.length
                ? "features.pricing.studio.subtitles"
                : "features.pricing.studio.subtitlesUnlimited",
            )}
          </p>
          {subtitleLimits.length ? (
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {subtitleLimits.map(({ key, value }) => (
                <li key={key} className="flex items-start gap-2.5">
                  <CheckIcon
                    className="mt-1 size-4 flex-none text-primary"
                    aria-hidden
                  />
                  {t(`features.pricing.studio.${key}`, {
                    value: value.toLocaleString("fa-IR"),
                  })}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
