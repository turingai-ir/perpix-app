import { useId } from "react";
import { Link } from "react-router";

import { Button, buttonVariants } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { useAppTranslate } from "@/shared/hooks";
import type { GenerationHistoryErrorKind } from "../model/conversation";

interface Props {
  kind: GenerationHistoryErrorKind;
  isRetrying: boolean;
  newConversationPath: string;
  onRetry: () => void;
}

export function GenerationHistoryError({
  kind,
  isRetrying,
  newConversationPath,
  onRetry,
}: Props) {
  const { t } = useAppTranslate();
  const titleId = useId();

  return (
    <Card
      padding="lg"
      role="alert"
      aria-labelledby={titleId}
      aria-busy={isRetrying}
      className="mx-auto my-6 w-full max-w-2xl"
    >
      <h2 id={titleId} className="text-title-3 font-semibold">
        {t(`pages.generation.historyError.${kind}.title`)}
      </h2>
      <p className="text-subhead text-muted-foreground">
        {t(`pages.generation.historyError.${kind}.description`)}
      </p>
      <div className="flex flex-wrap gap-group">
        {kind === "temporary" ? (
          <Button variant="tinted" disabled={isRetrying} onClick={onRetry}>
            {t("pages.generation.historyError.retry")}
          </Button>
        ) : null}
        <Link
          to={newConversationPath}
          className={buttonVariants({ variant: "outline" })}
        >
          {t("pages.generation.historyError.newConversation")}
        </Link>
      </div>
    </Card>
  );
}
