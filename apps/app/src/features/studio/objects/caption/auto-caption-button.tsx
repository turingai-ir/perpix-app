import { useState } from "react";
import { SparklesIcon } from "@animateicons/react/lucide";

import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { Button } from "@perpix/ui/components/button";
import { Progress } from "@perpix/ui/components/progress";
import { DictionaryEntryRow } from "./dictionary/dictionary-entry-row";
import { DictionaryPanel } from "./dictionary/dictionary-panel";
import { useDictionary } from "./dictionary/use-dictionary";
import { QuotaStatus } from "./quota/quota-status";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import { AiNote } from "../../components/ai-note";
import { ResponsivePanel } from "../../components/responsive-panel";
import { formatTime } from "../../model/timeline";
import type { CanvasSize } from "../base";
import type { DesignObject } from "../design-object";
import type { VideoObject } from "../video/video-model";
import type { SpeechOptions as Speech } from "./caption-request";
import { SpeechOptions } from "./speech-options";
import { useAutoCaption } from "./use-auto-caption";

interface AutoCaptionPanelProps {
  designId: string;
  video: VideoObject;
  /** Other uncaptioned videos in the design so the user can switch which clip to caption. */
  candidates?: readonly VideoObject[];
  onSelectVideo?: (video: VideoObject) => void;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (object: DesignObject) => void;
  /** Called immediately after a caption is generated so the editor can guide the user to style selection. */
  onCreated?: (captionId: string) => void;
  /** What was already asked for before the editor opened: with it the work starts by itself, once. */
  request?: Speech;
  /** Told when the work starts and ends, so the editor can keep the video in view meanwhile. */
  onWorkingChange?: (working: boolean) => void;
}

/** Asks the language, listens to the video's own sound on the server, and adds the words as a caption clip. */
export function AutoCaptionPanel({
  designId,
  video,
  candidates,
  onSelectVideo,
  canvas,
  objects,
  open,
  onOpenChange,
  onAdd,
  onCreated,
  request,
  onWorkingChange,
}: AutoCaptionPanelProps) {
  const { t } = useAppTranslate();
  const caption = useAutoCaption({
    designId,
    video,
    canvas,
    objects,
    open,
    onOpenChange,
    onAdd,
    onCreated,
    request,
    onWorkingChange,
  });

  const dictionary = useDictionary(open);
  const [managingDictionary, setManagingDictionary] = useState(false);
  const termCount = dictionary.data?.terms.length ?? 0;

  const footer = caption.blocked ? (
    <>
      {caption.upgrade ? (
        <Button variant="tinted" onClick={caption.upgrade}>
          {t("features.studio.caption.quota.upgrade")}
        </Button>
      ) : null}
      <Button variant="plain" onClick={() => caption.close(false)}>
        {t("features.studio.close")}
      </Button>
    </>
  ) : (
    <>
      <Button
        variant="brand"
        disabled={caption.busy || !caption.allowed}
        loading={caption.busy}
        onClick={() => void caption.start()}
      >
        <SparklesIcon aria-hidden />
        {t(
          caption.busy
            ? "features.studio.caption.workingShort"
            : "features.studio.caption.start",
        )}
      </Button>
      {caption.busy ? null : (
        <Button variant="plain" onClick={() => caption.close(false)}>
          {t("features.studio.delete.cancel")}
        </Button>
      )}
    </>
  );

  return (
    <>
      <ResponsivePanel
        open={open}
        onOpenChange={caption.close}
        // Once the sound is on its way PerPix pays for it, so the work is not stopped half way.
        dismissible={!caption.working}
        keepsCanvas={caption.busy}
        title={t("features.studio.caption.autoTitle")}
        description={caption.blocked ? undefined : t(caption.descriptionKey)}
        closeLabel={t("features.studio.close")}
        footer={footer}
      >
        {caption.busy ? (
          <Progress
            size="sm"
            value={null}
            aria-label={t("features.studio.caption.workingShort")}
          />
        ) : null}
        {!caption.busy && caption.blocked && caption.quota ? (
          <QuotaStatus quota={caption.quota} seconds={video.mediaDuration} />
        ) : null}
        {!caption.busy && !caption.blocked ? (
          <div className="flex flex-col gap-block">
            <AiNote>{t("features.studio.caption.aiPrecisionHint")}</AiNote>
            {candidates && candidates.length > 1 && onSelectVideo ? (
              <fieldset className="min-w-0 border-0 p-0">
                <legend className="sr-only">
                  {t("features.studio.caption.targetVideo")}
                </legend>
                <ScrollArea orientation="horizontal">
                  <div className="flex w-max gap-1.5 pb-3">
                    {candidates.map((candidate, index) => (
                      <Button
                        key={candidate.id}
                        size="sm"
                        shape="pill"
                        variant="outline"
                        aria-pressed={candidate.id === video.id}
                        className="shrink-0"
                        onClick={() => onSelectVideo(candidate)}
                      >
                        {t("features.studio.caption.clipOption", {
                          number: formatCount(index + 1),
                          start: formatTime(candidate.start),
                        })}
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </fieldset>
            ) : null}
            <SpeechOptions value={caption.speech} onChange={caption.setSpeech}>
              <DictionaryEntryRow
                termCount={termCount}
                onOpen={() => setManagingDictionary(true)}
              />
            </SpeechOptions>
            {caption.quota && !caption.free ? (
              <QuotaStatus
                quota={caption.quota}
                seconds={video.mediaDuration}
                onUpgrade={caption.upgrade}
              />
            ) : null}
          </div>
        ) : null}
      </ResponsivePanel>
      <DictionaryPanel
        open={managingDictionary}
        onOpenChange={setManagingDictionary}
      />
    </>
  );
}
