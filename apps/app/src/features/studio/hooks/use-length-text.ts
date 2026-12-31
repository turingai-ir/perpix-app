import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";

/** A length as it is said: "۱۰ دقیقه", "۳۰ ثانیه". */
export function useLengthText() {
  const { t } = useAppTranslate();
  return (seconds: number) =>
    seconds % 60 === 0
      ? t("features.studio.export.plan.minutes", {
          count: formatCount(seconds / 60),
        })
      : t("features.studio.export.plan.seconds", {
          count: formatCount(seconds),
        });
}
