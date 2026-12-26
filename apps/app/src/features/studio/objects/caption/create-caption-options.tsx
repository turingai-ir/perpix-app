import { Typography } from "@perpix/ui/components/typography";
import { usePlanTiers, usePricingFeature } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
import { isStoreBuild } from "@/shared/lib/app-store";
import type { SpeechOptions as Speech } from "./caption-request";
import { QuotaStatus } from "./quota/quota-status";
import type { TranscriptQuota } from "./quota/transcript-quota";
import { SpeechOptions } from "./speech-options";

interface CreateCaptionOptionsProps {
  /** The video has no sound to caption. */
  silent: boolean;
  seconds: number;
  quota?: TranscriptQuota;
  value: Speech;
  onChange: (value: Speech) => void;
  disabled: boolean;
  /** Closes the panel these are in, before the plans open. */
  onLeave: () => void;
}

/** In the "new video" panel: how to caption the picked video, or why it opens without captions. */
export function CreateCaptionOptions({
  silent,
  seconds,
  quota,
  value,
  onChange,
  disabled,
  onLeave,
}: CreateCaptionOptionsProps) {
  const { t } = useAppTranslate();
  const { openPricingFeature } = usePricingFeature();
  const { tiers } = usePlanTiers(!isStoreBuild(), "caption");
  const canUpgrade = !isStoreBuild() && tiers?.status !== "top";

  if (silent) {
    return (
      <Typography variant="footnote" tone="warning" role="alert">
        {t("features.studio.localVideo.noAudio")}
      </Typography>
    );
  }

  return (
    <>
      {quota?.status === "REACHED" ? null : (
        <SpeechOptions value={value} onChange={onChange} disabled={disabled} />
      )}
      {quota ? (
        <QuotaStatus
          quota={quota}
          seconds={seconds}
          // A store build sells nothing, and a top-tier user has nothing higher to buy.
          onUpgrade={
            canUpgrade
              ? () => {
                  onLeave();
                  openPricingFeature({ kind: "caption" });
                }
              : undefined
          }
        />
      ) : null}
    </>
  );
}
