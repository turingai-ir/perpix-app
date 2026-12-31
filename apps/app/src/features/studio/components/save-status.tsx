import { CloudUploadIcon, CloudCheckIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { SaveStatus as Status } from "../hooks/use-design-autosave";

interface SaveStatusProps {
  status: Status;
  onRetry: () => void;
}

const MESSAGES = {
  saved: "features.studio.editor.saved",
  saving: "features.studio.editor.saving",
  error: "features.studio.editor.saveFailed",
  conflict: "features.studio.editor.conflict",
} as const satisfies Record<Status, string>;

/** Whether the latest change has reached the server, announced politely so it does not interrupt. */
export function SaveStatus({ status, onRetry }: SaveStatusProps) {
  const { t } = useAppTranslate();
  const failed = status === "error";
  const conflict = status === "conflict";

  return (
    <div className="flex shrink-0 items-center gap-1" data-save-status={status}>
      {/* On a phone a quiet state is an icon, leaving the bar's room to the actions; a problem is always spelled out. */}
      {status === "saved" || status === "saving" ? (
        <span
          title={t(MESSAGES[status])}
          className={
            status === "saving"
              ? "inline-flex size-8 animate-pulse items-center justify-center rounded-full text-primary sm:hidden [&_svg]:size-4"
              : "inline-flex size-8 items-center justify-center rounded-full text-foreground/65 sm:hidden [&_svg]:size-4"
          }
          aria-hidden
        >
          {status === "saved" ? <CloudCheckIcon /> : <CloudUploadIcon />}
        </span>
      ) : null}
      <Typography
        render={<output />}
        variant="caption"
        tone={failed || conflict ? "destructive" : "muted"}
        className={failed || conflict ? undefined : "max-sm:sr-only"}
      >
        {t(MESSAGES[status])}
      </Typography>
      {failed ? (
        <Button size="xs" variant="subtle" onClick={onRetry}>
          {t("features.studio.retry")}
        </Button>
      ) : null}
      {conflict ? (
        <Button size="xs" variant="subtle" onClick={() => location.reload()}>
          {t("features.studio.editor.reload")}
        </Button>
      ) : null}
    </div>
  );
}
