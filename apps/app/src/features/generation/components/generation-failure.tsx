import type { FC } from "react";
import { RefreshCwIcon } from "@animateicons/react/lucide";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { TrackingCode } from "./tracking-code";

interface GenerationFailureProps {
  description: string;
  hint?: string;
  /** What it cost, when the backend guarantees it. */
  notice?: string;
  isRetrying: boolean;
  onRetry?: () => void;
  retryLabel: string;
  title: string;
  trackingCode?: string;
}

export const GenerationFailure: FC<GenerationFailureProps> = ({
  description,
  hint,
  notice,
  isRetrying,
  onRetry,
  retryLabel,
  title,
  trackingCode,
}) => (
  <Alert variant="destructive" className="max-w-3xl">
    <AlertTitle>{title}</AlertTitle>
    <AlertDescription className="flex flex-col gap-1">
      <p>{description}</p>
      {hint ? <p>{hint}</p> : null}
      {notice ? <p className="text-muted-foreground">{notice}</p> : null}
      {trackingCode ? <TrackingCode code={trackingCode} /> : null}
    </AlertDescription>
    {onRetry ? (
      <AlertAction>
        {/* `isRetrying` is page-wide busy state, not this card's retry: the
            new turn shows its own progress, so the icon must not spin. */}
        <Button
          type="button"
          variant="outline"
          disabled={isRetrying}
          onClick={onRetry}
        >
          <RefreshCwIcon aria-hidden="true" />
          {retryLabel}
        </Button>
      </AlertAction>
    ) : null}
  </Alert>
);
