import { useEffect, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@perpix/ui/components/alert-dialog";
import { Button } from "@perpix/ui/components/button";
import { DialogDescription, DialogTitle } from "@perpix/ui/components/dialog";
import { useAppTranslate } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";

interface ReviewStepProps {
  file: File;
  onUse: () => void;
  onAgain: () => void;
}

/** The recording as it came out. It is nowhere else yet, so nothing throws it away without asking. */
export function ReviewStep({ file, onUse, onAgain }: ReviewStepProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.recorder.${name}`);
  const [source, setSource] = useState<string>();
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSource(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useBackDismiss(true, () => setAsking((open) => !open));

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col gap-block">
      <div className="flex shrink-0 flex-col gap-1">
        <DialogTitle>{key("reviewTitle")}</DialogTitle>
        <DialogDescription>{key("reviewHint")}</DialogDescription>
      </div>
      <video
        src={source}
        controls
        playsInline
        aria-label={key("recorded")}
        className="min-h-0 w-full flex-1 rounded-card bg-night object-contain"
      />
      <div className="flex shrink-0 flex-col gap-group">
        <Button variant="brand" size="lg" onClick={onUse}>
          {key("use")}
        </Button>
        <Button variant="plain" onClick={() => setAsking(true)}>
          {key("again")}
        </Button>
      </div>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{key("againTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{key("againHint")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{key("keep")}</AlertDialogCancel>
            <AlertDialogAction onClick={onAgain}>
              {key("throwAway")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
