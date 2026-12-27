import {
  CaptionsIcon,
  FastForwardIcon,
  NotebookPenIcon,
  WandSparklesIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import type { SchemaAiTaskMessageResponse } from "@/shared/api";
import { VideoOutputItem } from "../../components/media-output/video-output-item";
import { useVideoInputSupport } from "../hooks/use-input-support";
import type { StudioPageState } from "../hooks/use-studio-page";
import { AgainButton } from "./again-button";

/** Finished videos and what to do with them next. */
export function VideoResult({
  files,
  message,
  requestMessage,
  nextSteps,
  resolveRequest,
  disabled,
}: {
  files: readonly string[];
  message: SchemaAiTaskMessageResponse;
  requestMessage?: SchemaAiTaskMessageResponse;
  nextSteps: StudioPageState["nextSteps"];
  resolveRequest: StudioPageState["resolveMessageRequest"];
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const canContinue = useVideoInputSupport("VIDEO");
  const source = requestMessage ?? message;

  return (
    <article className="flex w-full max-w-3xl animate-message-arrival flex-col gap-block motion-reduce:animate-none">
      {files.map((fileId, index) => (
        <div key={fileId} className="flex flex-col gap-group">
          <VideoOutputItem fileId={fileId} index={index} />
          <div
            role="group"
            aria-label={t("pages.generation.studio.next.label")}
            data-next-steps
            className="flex flex-wrap items-center gap-group"
          >
            <Button
              type="button"
              size="sm"
              variant="tinted"
              onClick={() => nextSteps.addCaptions(fileId)}
            >
              <CaptionsIcon aria-hidden="true" />
              {t("pages.generation.studio.next.captions")}
            </Button>
            {canContinue ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={disabled}
                  onClick={() => nextSteps.extendVideo(fileId)}
                >
                  <FastForwardIcon aria-hidden="true" />
                  {t("pages.generation.studio.next.extend")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={disabled}
                  onClick={() => nextSteps.changeVideo(fileId)}
                >
                  <WandSparklesIcon aria-hidden="true" />
                  {t("pages.generation.studio.next.change")}
                </Button>
              </>
            ) : null}
            {index === 0 ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="plain"
                  disabled={disabled}
                  onClick={() => nextSteps.editRequest(source)}
                >
                  <NotebookPenIcon aria-hidden="true" />
                  {t("pages.generation.image.chat.editRequest")}
                </Button>
                <AgainButton
                  media="VIDEO"
                  request={resolveRequest(source)}
                  disabled={disabled}
                  onConfirm={() => nextSteps.again(source)}
                />
              </>
            ) : null}
          </div>
        </div>
      ))}
    </article>
  );
}
