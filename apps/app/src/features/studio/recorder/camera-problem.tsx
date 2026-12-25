import { CameraOffIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { CameraProblem as Problem } from "./camera";

interface CameraProblemProps {
  problem: Problem;
  onRetry: () => void;
}

/** Says why there is no picture and what to do about it. */
export function CameraProblem({ problem, onRetry }: CameraProblemProps) {
  const { t } = useAppTranslate();
  return (
    <div
      role="alert"
      className="flex max-w-sm flex-col items-center gap-block px-inset text-center"
    >
      <CameraOffIcon className="size-10 text-muted-foreground" aria-hidden />
      <Typography variant="body">
        {t(`features.studio.recorder.problems.${problem}`)}
      </Typography>
      <Button variant="tinted" onClick={onRetry}>
        {t("features.studio.recorder.retry")}
      </Button>
    </div>
  );
}
