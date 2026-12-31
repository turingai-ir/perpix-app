import {
  Alert,
  AlertAction,
  AlertDescription,
} from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import { Link as RouterLink } from "react-router";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";

interface DesignsErrorProps {
  message?: string;
  /** Omitted when trying again cannot help, such as for a design that is gone. */
  onRetry?: () => void;
  /** Offers the list of videos: the way on when this one cannot be opened. */
  toList?: boolean;
}

export function DesignsError({ message, onRetry, toList }: DesignsErrorProps) {
  const { t } = useAppTranslate();

  return (
    <Alert variant="destructive" className="mx-auto max-w-md">
      <AlertDescription className="text-body text-foreground">
        {message ?? t("features.studio.errors.generic")}
      </AlertDescription>
      {onRetry ? (
        <AlertAction>
          <Button size="sm" onClick={onRetry}>
            {t("features.studio.retry")}
          </Button>
        </AlertAction>
      ) : null}
      {toList ? (
        <AlertAction>
          <Button
            size="sm"
            nativeButton={false}
            render={<RouterLink to={APP_ROUTES_KEY.studio.path} />}
          >
            {t("features.studio.list.title")}
          </Button>
        </AlertAction>
      ) : null}
    </Alert>
  );
}
