import type { FC } from "react";
import { CheckIcon, CopyIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { useCopied } from "../hooks/use-copied";

/** The answer's id, for the user to give support; copied whole. */
export const TrackingCode: FC<{ code: string }> = ({ code }) => {
  const { t } = useAppTranslate();
  const { copied, copy } = useCopied();
  return (
    <div className="flex items-center gap-1 text-caption text-muted-foreground">
      <span>{t("common.generationFailure.trackingCode")}</span>
      <bdi className="font-mono" data-tracking-code={code}>
        {code.slice(0, 8)}
      </bdi>
      <Button
        aria-label={t(
          copied
            ? "common.generationFailure.trackingCodeCopied"
            : "common.generationFailure.copyTrackingCode",
        )}
        onClick={() => void copy(code)}
        size="icon-sm"
        type="button"
        variant="plain"
      >
        {copied ? (
          <CheckIcon aria-hidden="true" />
        ) : (
          <CopyIcon aria-hidden="true" />
        )}
      </Button>
    </div>
  );
};
