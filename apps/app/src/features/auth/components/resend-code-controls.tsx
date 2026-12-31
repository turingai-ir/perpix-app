import type { FC } from "react";
import { toast } from "@perpix/ui/components/toast";

import type { AuthChallenge, ChallengePurpose } from "../model/types";
import { useChallengeTimers } from "../hooks/use-challenge-timers";
import {
  usePasswordResetChallengeMutation,
  useStartAuthMutation,
  useResendChallengeMutation,
} from "../hooks/use-auth-mutations";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface ResendCodeControlsProps {
  purpose: ChallengePurpose;
  phone: string;
  challenge: AuthChallenge;
  onChallenge: (challenge: AuthChallenge) => void;
  onError: (error: unknown) => void;
  lockedSeconds: number;
  onBack: () => void;
}

export const ResendCodeControls: FC<ResendCodeControlsProps> = ({
  purpose,
  phone,
  challenge,
  onChallenge,
  onError,
  lockedSeconds,
  onBack,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const timers = useChallengeTimers(challenge);
  const resend = useResendChallengeMutation();
  const start = useStartAuthMutation();
  const reset = usePasswordResetChallengeMutation();
  const isExpired = timers.expiresInSeconds <= 0;
  const isPending = resend.isPending || start.isPending || reset.isPending;

  const handleClick = async () => {
    try {
      if (isExpired && purpose === "registration") {
        const result = await start.mutateAsync(phone);
        if (result.next_step === "password") {
          onBack();
          return;
        }
        onChallenge(result);
      } else if (isExpired) {
        onChallenge(await reset.mutateAsync(phone));
      } else {
        onChallenge(await resend.mutateAsync(challenge.challenge_id));
      }
      toast.info(t("features.auth.toasts.codeResent"));
    } catch (error) {
      onError(error);
    }
  };

  if (!isExpired && timers.resendInSeconds > 0) {
    return (
      <Typography variant="subhead" tone="muted">
        {t("features.auth.complete.resendIn", {
          seconds: timers.resendInSeconds,
        })}
      </Typography>
    );
  }

  return (
    <Button
      type="button"
      variant="plain"
      disabled={isPending || lockedSeconds > 0}
      onClick={handleClick}
    >
      {t(
        isExpired
          ? "features.auth.complete.requestNew"
          : "features.auth.complete.resend",
      )}
    </Button>
  );
};
