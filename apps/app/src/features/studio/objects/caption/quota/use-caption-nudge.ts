import { studioBenefits, useActiveSubscription } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
import { isStoreBuild } from "@/shared/lib/app-store";

/** The pitch for someone on the free caption plan, with their daily limit in it; null for everyone else. */
export function useCaptionNudge(enabled: boolean): string | null {
  const { t } = useAppTranslate();
  const plan = useActiveSubscription(enabled, "caption").data?.plan;
  if (!plan?.is_default || isStoreBuild()) return null;
  const dailyLimit = studioBenefits(
    plan as unknown as Parameters<typeof studioBenefits>[0],
  )?.subtitleLimits?.find(({ key }) => key === "dailyCount")?.value;
  return dailyLimit
    ? t("features.studio.caption.createdNudge", {
        count: dailyLimit.toLocaleString("fa-IR"),
      })
    : null;
}
