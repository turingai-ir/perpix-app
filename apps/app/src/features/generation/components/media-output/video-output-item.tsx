import { useRef } from "react";
import {
  CheckIcon,
  ClapperboardIcon,
  DownloadIcon,
  ExpandIcon,
} from "@animateicons/react/lucide";

import { useVideoOutput } from "../../hooks/use-video-output";
import { VideoOutputDialog } from "./video-output-dialog";
import {
  VideoOutputActions,
  VideoOutputBadge,
  VideoOutputFooter,
  VideoOutputHeader,
  VideoOutputHint,
  VideoOutputScreen,
  VideoOutputTitle,
} from "./video-output-parts";

import { Button } from "@perpix/ui/components/button";
import { Dialog, DialogTrigger } from "@perpix/ui/components/dialog";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { MediaUnavailableState } from "./media-unavailable-state";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface Props {
  fileId: string;
  index?: number;
}

export function VideoOutputItem({ fileId, index = 0 }: Props) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const {
    download,
    downloadUrl,
    hasMediaError,
    isMissing,
    isLoading,
    isRefreshing,
    mediaKey,
    onMediaError,
    previewUrl,
    retry,
  } = useVideoOutput(fileId);
  const player = useRef<HTMLVideoElement>(null);
  const label = `${t("common.video")} ${index + 1}`;

  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) player.current?.pause();
      }}
    >
      <div
        role="group"
        aria-label={label}
        className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background shadow-[0_12px_30px] shadow-night/10"
      >
        <VideoOutputHeader>
          <VideoOutputTitle>
            <ClapperboardIcon aria-hidden="true" />
            {label}
          </VideoOutputTitle>
          {previewUrl && !hasMediaError ? (
            <VideoOutputBadge>
              <CheckIcon aria-hidden="true" />
              {t("pages.generation.video.output.ready")}
            </VideoOutputBadge>
          ) : null}
        </VideoOutputHeader>
        <VideoOutputScreen unavailable={!previewUrl || hasMediaError}>
          {previewUrl && !hasMediaError ? (
            // Generated videos do not include a captions track in the file contract.
            // oxlint-disable-next-line jsx-a11y/media-has-caption
            <video
              key={mediaKey}
              ref={player}
              onError={onMediaError}
              aria-label={label}
              src={previewUrl}
              controls
              playsInline
              preload="metadata"
            />
          ) : null}
          {isLoading ? (
            <Skeleton className="h-48 max-h-[55dvh] w-full motion-reduce:animate-none" />
          ) : null}
          {!isLoading && (!previewUrl || hasMediaError) ? (
            <MediaUnavailableState
              kind={isMissing ? "missing" : "temporary"}
              showRetentionInfo
              actionTo="/generation/video"
              actionLabel={t("pages.generation.mediaUnavailable.newVideo")}
              onRetry={retry}
              isRefreshing={isRefreshing}
            />
          ) : null}
        </VideoOutputScreen>
        {!isMissing && (
          <VideoOutputFooter>
            {previewUrl && !hasMediaError ? (
              <VideoOutputHint>
                {t("pages.generation.video.output.hint")}
              </VideoOutputHint>
            ) : null}
            <VideoOutputActions>
              <Button
                variant="brand"
                type="button"
                className="min-h-touch gap-2"
                disabled={!downloadUrl}
                onClick={download}
              >
                <DownloadIcon aria-hidden="true" />
                {t("common.download")}
              </Button>
              <DialogTrigger
                render={
                  <Button
                    type="button"
                    variant="tinted"
                    className="min-h-touch gap-2"
                    disabled={!previewUrl}
                  />
                }
              >
                <ExpandIcon aria-hidden="true" />
                {t("pages.generation.video.output.preview")}
              </DialogTrigger>
            </VideoOutputActions>
          </VideoOutputFooter>
        )}
      </div>
      <VideoOutputDialog
        label={label}
        previewUrl={previewUrl}
        downloadUrl={downloadUrl}
        onDownload={download}
        hasMediaError={hasMediaError}
        isMissing={isMissing}
        isRefreshing={isRefreshing}
        mediaKey={mediaKey}
        onMediaError={onMediaError}
        onRetry={retry}
      />
    </Dialog>
  );
}
