import {
  Alert,
  AlertAction,
  AlertDescription,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";

interface DesignsErrorProps {
  message?: string;
  /** Omitted when trying again cannot help, such as for a design that is gone. */
  onRetry?: () => void;
}

export function DesignsError({ message, onRetry }: DesignsErrorProps) {
  const { t } = useAppTranslate();

  return (
    <Alert variant="destructive" className="mx-auto max-w-md">
      <AlertDescription className="text-body text-foreground">
        {message ?? t("features.studioV2.errors.generic")}
      </AlertDescription>
      {onRetry ? (
        <AlertAction>
          <Button size="sm" onClick={onRetry}>
            {t("features.studioV2.retry")}
          </Button>
        </AlertAction>
      ) : null}
    </Alert>
  );
}
