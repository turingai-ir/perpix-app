import { useState } from "react";
import { LoaderCircleIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { DialogDescription, DialogTitle } from "@perpix/ui/components/dialog";
import { List, ListSwitch } from "@perpix/ui/components/list";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";
import { ConfirmDialog } from "./confirm-dialog";
import { RecordedVideo } from "./recorded-video";
import type { Take } from "./take-model";
import { useFinished } from "./use-finished";

interface ReviewStepProps {
  take: Take;
  mirrorSelfie: boolean;
  onMirror: (mirrorSelfie: boolean) => void;
  onUse: (file: File) => void;
  onBackToCamera: () => void;
  onAgain: () => void;
}

/** The recording as it came out. It is in no design yet, so nothing throws it away without asking. */
export function ReviewStep(props: ReviewStepProps) {
  const { take, mirrorSelfie } = props;
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.recorder.${name}`);
  const [asking, setAsking] = useState(false);
  const front = take.facing === "user";
  const { state, retry } = useFinished(take.parts, front && mirrorSelfie);
  useBackDismiss(true, () => setAsking(true));
  const video = state.status === "done" ? state.video : null;

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col gap-block">
      <div className="flex shrink-0 flex-col gap-1">
        <DialogTitle>{key("reviewTitle")}</DialogTitle>
        <DialogDescription>{key("reviewHint")}</DialogDescription>
      </div>
      {video ? <RecordedVideo video={video} take={take} /> : null}
      {video ? null : (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-block text-center">
          {state.status === "failed" ? (
            <>
              <Typography variant="body" render={<p role="alert" />}>
                {key("joinFailed")}
              </Typography>
              <Button variant="glass" onClick={retry}>
                {key("retry")}
              </Button>
            </>
          ) : (
            <output className="flex items-center gap-2 text-subhead">
              <LoaderCircleIcon
                className="size-5 animate-spin"
                data-keep-motion
                aria-hidden
              />
              {key("finishing")}
            </output>
          )}
        </div>
      )}
      {front ? (
        <List variant="flat" className="shrink-0">
          <ListSwitch
            description={
              mirrorSelfie && video && !video.mirrored
                ? key("mirrorFailed")
                : key("mirrorHint")
            }
            checked={mirrorSelfie}
            disabled={state.status === "working"}
            onCheckedChange={props.onMirror}
          >
            {key("mirror")}
          </ListSwitch>
        </List>
      ) : null}
      <div className="flex shrink-0 flex-col gap-group">
        <Button
          variant="tinted"
          size="lg"
          disabled={!video}
          onClick={() => video && props.onUse(video.file)}
        >
          {key("use")}
        </Button>
        <div className="flex gap-group">
          <Button
            variant="plain"
            className="flex-1"
            onClick={props.onBackToCamera}
          >
            {key("backToCamera")}
          </Button>
          <Button
            variant="plain"
            className="flex-1"
            onClick={() => setAsking(true)}
          >
            {key("again")}
          </Button>
        </div>
      </div>
      <ConfirmDialog
        open={asking}
        title={key("againTitle")}
        hint={key("againHint")}
        cancel={key("keep")}
        confirm={key("throwAway")}
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false);
          props.onAgain();
        }}
      />
    </div>
  );
}
