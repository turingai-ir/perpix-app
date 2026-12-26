import { useState, useRef } from "react";

import { Dialog, DialogContent } from "@perpix/ui/components/dialog";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { CameraStage } from "./camera-stage";
import { ConfirmDialog } from "./confirm-dialog";
import { keepPreferences } from "../services/settings-sync";
import {
  keepPrompterSettings,
  readPrompterSettings,
  type PrompterSettings,
} from "./prompter-settings";
import { ReviewStep } from "./review-step";
import { ScriptStep } from "./script-step";
import { useKeptTake } from "./use-kept-take";
import { useTake } from "./use-take";

interface RecorderDialogProps {
  open: boolean;
  onClose: () => void;
  onRecorded: (file: File) => void;
}

type Step = "script" | "camera" | "review";

/** Records a video of the user speaking, with their script moving by next to the lens: script, camera, then a look at it. */
export function RecorderDialog({
  open,
  onClose,
  onRecorded,
}: RecorderDialogProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.recorder.${name}`);
  const [step, setStep] = useState<Step>("script");
  const [settings, setSettings] = useState(readPrompterSettings);
  const [leaving, setLeaving] = useState(false);
  const take = useTake();
  const parts = take.take?.parts.length ?? 0;
  const kept = useKeptTake(open, parts > 0);
  const review = step === "review" && take.take && parts > 0;
  const onCamera = step === "camera";
  const change = (patch: Partial<PrompterSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    keepPrompterSettings(next);
    keepPreferences();
  };
  const close = () => {
    setStep("script");
    setLeaving(false);
    onClose();
  };
  const askToClose = () => (parts > 0 ? setLeaving(true) : close());
  // The camera and the recording answer Back and Escape themselves; only the script may simply be closed.
  const popup = useRef<HTMLDivElement>(null);
  const canClose = step === "script";
  useBackDismiss(open && canClose, askToClose);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && canClose) askToClose();
      }}
    >
      <DialogContent
        size="screen"
        variant="bare"
        scrim={false}
        closeLabel={canClose ? t("features.studio.close") : undefined}
        // The script is often kept from last time: no keyboard until it is asked for.
        ref={popup}
        initialFocus={popup}
        className={cn(
          // Over a picture the controls are light on dark in either theme.
          onCamera ? "dark gap-group bg-night" : "bg-background",
        )}
      >
        {step === "script" ? (
          <ScriptStep
            settings={settings}
            onChange={change}
            onNext={() => setStep("camera")}
            onLastTake={
              kept.used && parts === 0
                ? () => {
                    take.restore(kept.used!);
                    kept.forget();
                    setStep("review");
                  }
                : undefined
            }
          />
        ) : null}
        {onCamera ? (
          <CameraStage
            settings={settings}
            onChange={change}
            take={take}
            onBack={() => setStep("script")}
            onDone={() => setStep("review")}
          />
        ) : null}
        {review ? (
          <ReviewStep
            take={take.take!}
            mirrorSelfie={settings.mirrorSelfie}
            onMirror={(mirrorSelfie) => change({ mirrorSelfie })}
            onUse={(file) => {
              take.markUsed();
              kept.forget();
              close();
              onRecorded(file);
            }}
            onBackToCamera={() => setStep("camera")}
            onAgain={() => {
              take.discard();
              setStep("camera");
            }}
          />
        ) : null}
        <ConfirmDialog
          open={open && kept.unfinished !== null}
          dismissible={false}
          title={key("restoreTitle")}
          hint={key("restoreHint")}
          cancel={key("restore")}
          confirm={key("throwAway")}
          onCancel={() => {
            if (!kept.unfinished) return;
            take.restore(kept.unfinished);
            kept.forget();
            setStep("camera");
          }}
          onConfirm={() => {
            take.discard();
            kept.forget();
          }}
        />
        <ConfirmDialog
          open={leaving}
          harmless={take.saved}
          title={key("closeTitle")}
          hint={key(take.saved ? "closeHint" : "closeLost")}
          cancel={key("keep")}
          confirm={key("leave")}
          onCancel={() => setLeaving(false)}
          onConfirm={close}
        />
      </DialogContent>
    </Dialog>
  );
}
