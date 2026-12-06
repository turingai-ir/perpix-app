import { useEffect, useRef, useState } from "react";

import { Button } from "@perpix/ui/components/button";
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@perpix/ui/components/radio-group";
import { toast } from "@perpix/ui/components/toast";
import { usePresets } from "@/features/studio";
import { useAppTranslate } from "@/shared/hooks";
import { HttpStatus } from "@/shared/utils";
import {
  FetchHttpError,
  FetchNetworkError,
  FetchTimeoutError,
} from "@/shared/utils/custom-fetch/fetch-errors";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { CanvasSize } from "../base";
import type { DesignObject } from "../design-object";
import type { VideoObject } from "../video/video-model";
import { captionForVideo } from "./caption-model";
import { knownWords } from "./known-words";
import type { SpeechLanguage } from "./transcribe";
import { AudioUnavailable, useVideoWords } from "./use-video-words";

const LANGUAGES: SpeechLanguage[] = ["auto", "fa", "en"];

interface AutoCaptionPanelProps {
  designId: string;
  video: VideoObject;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (object: DesignObject) => void;
}

/** Asks the language, listens to the video's own sound on the server, and adds the words as a caption clip. */
export function AutoCaptionPanel({
  designId,
  video,
  canvas,
  objects,
  open,
  onOpenChange,
  onAdd,
}: AutoCaptionPanelProps) {
  const { t } = useAppTranslate();
  const [language, setLanguage] = useState<SpeechLanguage>("auto");
  const [working, setWorking] = useState(false);
  const running = useRef<AbortController | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  const { run, stage } = useVideoWords(designId);
  const presets = usePresets();
  const isLocal = video.source.kind === "local";

  /**
   * The message for a failure, or null when the app already told the user: every failed request is reported by
   * the app (network, pricing sheet, daily limit, the server's own message), so only what it cannot know is said here.
   */
  const failureKey = (error: unknown): string | null => {
    if (error instanceof AudioUnavailable) {
      return `features.studio.localVideo.${error.reason}`;
    }
    if (error instanceof FetchHttpError) {
      return error.response.status === HttpStatus.NOT_FOUND
        ? "features.studioV2.caption.expired"
        : null;
    }
    if (
      error instanceof FetchNetworkError ||
      error instanceof FetchTimeoutError
    ) {
      return null;
    }
    return "features.studioV2.caption.failed";
  };

  const start = async () => {
    const controller = new AbortController();
    running.current = controller;
    setWorking(true);
    try {
      // The same file heard before in this design is not paid for again.
      const words =
        knownWords(objects, video) ??
        (await run(video, language, controller.signal));
      if (words.length === 0) {
        toast.warning(t("features.studioV2.caption.noSpeech"));
        return;
      }
      const first = presets.data?.system.find((preset) => preset.is_active);
      onAdd(captionForVideo(video, words, canvas, first));
      onOpenChange(false);
    } catch (error) {
      const key = controller.signal.aborted ? null : failureKey(error);
      if (key) toast.error(t(key));
    } finally {
      setWorking(false);
    }
  };

  const close = (next: boolean) => {
    if (!next) running.current?.abort();
    onOpenChange(next);
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={close}
      // Once the sound is on its way PerPix pays for it, so the work is not stopped half way.
      dismissible={!working}
      title={t("features.studioV2.caption.autoTitle")}
      description={t(
        working
          ? `features.studioV2.caption.stage.${stage === "idle" ? "transcribing" : stage}`
          : isLocal
            ? "features.studioV2.caption.deviceHint"
            : "features.studioV2.caption.autoHint",
      )}
      closeLabel={t("features.studioV2.close")}
      footer={
        <>
          <Button disabled={working} onClick={() => void start()}>
            {t(
              working
                ? "features.studioV2.caption.workingShort"
                : "features.studioV2.caption.start",
            )}
          </Button>
          {working ? null : (
            <Button variant="plain" onClick={() => close(false)}>
              {t("features.studioV2.delete.cancel")}
            </Button>
          )}
        </>
      }
    >
      <RadioGroup
        value={language}
        disabled={working}
        onValueChange={(value) => setLanguage(value as SpeechLanguage)}
        aria-label={t("features.studioV2.caption.language")}
      >
        {LANGUAGES.map((code) => (
          <RadioGroupCard key={code}>
            <RadioGroupItem value={code} />
            {t(`features.studioV2.caption.languages.${code}`)}
          </RadioGroupCard>
        ))}
      </RadioGroup>
    </ResponsivePanel>
  );
}
