import type { FC } from "react";
import { ShieldCheckIcon } from "@animateicons/react/lucide";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@perpix/ui/components/alert";
import { useAppTranslate } from "@/shared/hooks";
import { TrackingCode } from "./tracking-code";

/**
 * Shown instead of the progress placeholder while support reviews the
 * generation: it is not generating, and support will finish or fail it.
 */
export const GenerationReview: FC<{ trackingCode: string }> = ({
  trackingCode,
}) => {
  const { t } = useAppTranslate();
  return (
    <Alert
      data-generation-review=""
      className="max-w-3xl"
      icon={<ShieldCheckIcon aria-hidden="true" />}
    >
      <AlertTitle>{t("common.generationReview.title")}</AlertTitle>
      <AlertDescription className="flex flex-col gap-1">
        <p>{t("common.generationReview.description")}</p>
        <p className="text-muted-foreground">
          {t("common.generationReview.notCharged")}
        </p>
        <TrackingCode code={trackingCode} />
      </AlertDescription>
    </Alert>
  );
};
