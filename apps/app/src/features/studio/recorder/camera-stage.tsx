import { useState } from "react";
import { LoaderCircleIcon } from "@animateicons/react/lucide";

import { DialogDescription, DialogTitle } from "@perpix/ui/components/dialog";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import { CameraNotices } from "./camera-notices";
import { CameraPreview } from "./camera-preview";
import { CameraProblem } from "./camera-problem";
import { CameraSettings } from "./camera-settings";
import { CameraToolbar } from "./camera-toolbar";
import { ConfirmDialog } from "./confirm-dialog";
import type { PrompterSettings } from "./prompter-settings";
import { PrompterText } from "./prompter-text";
import { RecordControls } from "./record-controls";
import { useCameraStage } from "./use-camera-stage";
import type { TakeControls } from "./use-take";

interface CameraStageProps {
  settings: PrompterSettings;
  onChange: (patch: Partial<PrompterSettings>) => void;
  take: TakeControls;
  onBack: () => void;
  onDone: () => void;
}

/** The camera's picture with the script over it, and the button that records. */
export function CameraStage(props: CameraStageProps) {
  const { settings, onChange, take } = props;
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.recorder.${name}`);
  const stage = useCameraStage(props);
  const [tuning, setTuning] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { camera, facing, phase } = stage;
  const front = facing === "user";
  // The front camera has no torch: the screen itself lights the face.
  const screenLight = front
    ? {
        on: settings.screenLight,
        toggle: () => onChange({ screenLight: !settings.screenLight }),
      }
    : null;

  return (
    <div className="contents" onPointerDown={stage.wake}>
      <DialogTitle className="sr-only">{key("title")}</DialogTitle>
      <DialogDescription className="sr-only">{key("intro")}</DialogDescription>
      <CameraPreview
        video={stage.refs.picture}
        facing={facing}
        picture={stage.size}
        guides={settings.guides}
        light={front && settings.screenLight}
      />
      <CameraToolbar
        idle={phase === "ready"}
        recording={phase === "recording"}
        time={stage.time}
        parts={stage.parts}
        onBack={props.onBack}
        light={stage.torchLight ?? screenLight}
        onTurn={stage.turn}
        onSettings={() => setTuning(true)}
      />
      {stage.words > 0 && camera.state !== "problem" ? (
        <PrompterText
          script={settings.script}
          size={settings.textSize}
          box={stage.refs.box}
          text={stage.refs.text}
        />
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-group">
        {camera.state === "problem" ? (
          <CameraProblem problem={camera.problem} onRetry={stage.retry} />
        ) : null}
        {phase === "countdown" ? (
          <output className="flex size-24 shrink items-center justify-center rounded-full glass-clear text-large-title font-bold">
            {formatCount(stage.count)}
          </output>
        ) : null}
        {camera.state === "opening" ? (
          <output className="flex items-center gap-2 rounded-full glass-clear px-4 py-2 text-subhead">
            <LoaderCircleIcon
              className="size-5 animate-spin"
              data-keep-motion
              aria-hidden
            />
            {key("opening")}
          </output>
        ) : null}
        <CameraNotices notices={stage.notices} />
      </div>
      <RecordControls
        phase={phase}
        parts={stage.parts}
        disabled={phase === "ready" && !stage.canRecord}
        meter={stage.refs.meter}
        speed={stage.words > 0 ? settings.wordsPerMinute : null}
        onSpeed={(wordsPerMinute) => onChange({ wordsPerMinute })}
        onRecord={stage.start}
        onPause={stage.stop}
        onDone={stage.done}
        onDeleteLast={() => setDeleting(true)}
      />
      <CameraSettings
        open={tuning}
        onClose={() => setTuning(false)}
        settings={settings}
        onChange={onChange}
        microphones={stage.microphones}
      />
      <ConfirmDialog
        open={deleting}
        title={key("deleteLastTitle")}
        hint={key("deleteLastHint")}
        cancel={key("keep")}
        confirm={key("throwAway")}
        onCancel={() => setDeleting(false)}
        onConfirm={() => {
          setDeleting(false);
          take.dropLast();
        }}
      />
    </div>
  );
}
