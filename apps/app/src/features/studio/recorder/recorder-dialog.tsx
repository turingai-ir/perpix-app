import { useState } from "react";

import { Dialog, DialogContent } from "@perpix/ui/components/dialog";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { CameraStage } from "./camera-stage";
import {
  keepPrompterSettings,
  readPrompterSettings,
  type PrompterSettings,
} from "./prompter-settings";
import { ReviewStep } from "./review-step";
import { ScriptStep } from "./script-step";

interface RecorderDialogProps {
  open: boolean;
  onClose: () => void;
  onRecorded: (file: File) => void;
}

/** Records a video of the user speaking, with their script moving by next to the lens: script, camera, then a look at it. */
export function RecorderDialog({
  open,
  onClose,
  onRecorded,
}: RecorderDialogProps) {
  const { t } = useAppTranslate();
  const [step, setStep] = useState<"script" | "camera">("script");
  const [settings, setSettings] = useState(readPrompterSettings);
  const [file, setFile] = useState<File | null>(null);
  const onCamera = step === "camera" && !file;
  const change = (patch: Partial<PrompterSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    keepPrompterSettings(next);
  };
  const close = () => {
    setStep("script");
    setFile(null);
    onClose();
  };
  // The camera and the recording answer Back and Escape themselves; only the script may simply be closed.
  const canClose = step === "script";
  useBackDismiss(open && canClose, close);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && canClose) close();
      }}
    >
      <DialogContent
        size="screen"
        variant="bare"
        scrim={false}
        closeLabel={canClose ? t("features.studio.close") : undefined}
        className={cn(
          "pt-safe pb-safe",
          // Over a picture the controls are light on dark in either theme.
          onCamera ? "dark gap-block bg-night" : "bg-background",
        )}
      >
        {step === "script" ? (
          <ScriptStep
            settings={settings}
            onChange={change}
            onNext={() => setStep("camera")}
          />
        ) : null}
        {onCamera ? (
          <CameraStage
            settings={settings}
            onChange={change}
            onBack={() => setStep("script")}
            onRecorded={setFile}
          />
        ) : null}
        {file ? (
          <ReviewStep
            file={file}
            onAgain={() => setFile(null)}
            onUse={() => {
              close();
              onRecorded(file);
            }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
