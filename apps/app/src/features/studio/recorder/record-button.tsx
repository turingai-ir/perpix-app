import { lazy, Suspense, useState } from "react";
import { VideoIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { LazyModalFallback } from "@/shared/components/lazy-modal-fallback";
import { useAppTranslate } from "@/shared/hooks";
import { canRecord } from "./camera";

/** Most visits record nothing, so the recorder is loaded when it is opened. */
const RecorderDialog = lazy(() =>
  import("./recorder-dialog").then((module) => ({
    default: module.RecorderDialog,
  })),
);

interface RecordButtonProps {
  disabled?: boolean;
  onRecorded: (file: File) => void;
}

/** Records a new video instead of picking one; not there where the browser cannot record. */
export function RecordButton({ disabled, onRecorded }: RecordButtonProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  if (!canRecord()) return null;

  return (
    <>
      <Button
        type="button"
        variant="glass"
        disabled={disabled}
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
      >
        <VideoIcon aria-hidden />
        {t("features.studio.recorder.open")}
      </Button>
      {used ? (
        <Suspense fallback={<LazyModalFallback />}>
          <RecorderDialog
            open={open}
            onClose={() => setOpen(false)}
            onRecorded={onRecorded}
          />
        </Suspense>
      ) : null}
    </>
  );
}
