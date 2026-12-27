import type { FC } from "react";
import { ArrowLeftIcon, LoaderCircleIcon } from "@animateicons/react/lucide";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";

export const FormAlert: FC<{ message: string | null }> = ({ message }) =>
  message ? (
    <Alert variant="destructive">
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  ) : null;

interface SubmitButtonProps {
  label: string;
  isPending: boolean;
  lockedSeconds?: number;
}

export const SubmitButton: FC<SubmitButtonProps> = ({
  label,
  isPending,
  lockedSeconds = 0,
}) => (
  <Button
    variant="tinted"
    size="lg"
    className="w-full justify-between"
    type="submit"
    disabled={isPending || lockedSeconds > 0}
  >
    <span>
      {label}
      {lockedSeconds > 0 ? ` (${lockedSeconds})` : null}
    </span>
    <span aria-hidden="true" data-auth-submit-icon="" className="flex">
      {isPending ? (
        <LoaderCircleIcon className="animate-spin" />
      ) : (
        <ArrowLeftIcon />
      )}
    </span>
  </Button>
);
