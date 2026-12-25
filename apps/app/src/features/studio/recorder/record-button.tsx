import { useState } from "react";
import { VideoIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { canRecord } from "./camera";
import { RecorderDialog } from "./recorder-dialog";

interface RecordButtonProps {
  disabled?: boolean;
  onRecorded: (file: File) => void;
}

/** Records a new video instead of picking one; not there where the browser cannot record. */
export function RecordButton({ disabled, onRecorded }: RecordButtonProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  if (!canRecord()) return null;

  return (
    <>
      <Button
        type="button"
        variant="tinted"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        <VideoIcon aria-hidden />
        {t("features.studio.recorder.open")}
      </Button>
      <RecorderDialog
        open={open}
        onClose={() => setOpen(false)}
        onRecorded={onRecorded}
      />
    </>
  );
}
