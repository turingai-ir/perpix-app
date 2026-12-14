import { useCallback, useRef, useSyncExternalStore } from "react";
import {
  CaptionsIcon,
  CirclePlusIcon,
  EllipsisIcon,
  SparklesIcon,
  VideoIcon,
  Volume2Icon,
  VolumeXIcon,
} from "@animateicons/react/lucide";

import { Toolbar } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import { type Playhead } from "../hooks/use-playhead";
import { resolveDockContext, type DockContext } from "../model/dock-context";
import type { CanvasSize } from "../objects/base";
import type { CaptionObject } from "../objects/caption/caption-model";
import { type DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";
import { useMediaStatus } from "../objects/video/use-media-status";
import { VideoRecoveryAction } from "../objects/video/video-recovery-action";
import { DenoiseAction } from "../objects/video/denoise-action";
import { DockAction } from "./dock-action";

interface DesignDockProps {
  designId: string;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  /** How long the design runs, in seconds. */
  duration: number;
  selectedId: string | null;
  playhead: Playhead;
  onSwap: (oldId: string, object: DesignObject) => void;
  onChange: (object: DesignObject) => void;
  onAddVideo: () => void;
  onAutoCaption: (video: VideoObject) => void;
  onStyleCaption: (caption: CaptionObject) => void;
  onEditText?: (id: string) => void;
  onToggleMute: (video: VideoObject) => void;
  onOpenMore: () => void;
  /** Omits outer toolbar glass when unified inside the bottom editor tray. */
  embedded?: boolean;
}

const NOOP_UNSUBSCRIBE = () => {};

/**
 * Resolves dock context while avoiding 10Hz playback re-renders: only subscribes to the
 * playhead when multiple videos exist (so active clip can change over time), and returns
 * the previous snapshot reference whenever the resolved mode/targets are unchanged.
 */
function useDockContext(
  objects: readonly DesignObject[],
  selectedId: string | null,
  playhead: Playhead,
  duration: number,
): DockContext {
  const cachedRef = useRef<DockContext | null>(null);
  const videoCount = objects.reduce(
    (count, object) => (object.kind === "video" ? count + 1 : count),
    0,
  );
  const subscribe = useCallback(
    (listener: () => void) =>
      videoCount > 1 ? playhead.subscribe(listener) : NOOP_UNSUBSCRIBE,
    [playhead, videoCount],
  );
  return useSyncExternalStore(subscribe, () => {
    const next = resolveDockContext(
      objects,
      selectedId,
      playhead.time,
      duration,
    );
    const prev = cachedRef.current;
    if (
      prev &&
      prev.mode === next.mode &&
      prev.activeVideo === next.activeVideo &&
      prev.activeCaption === next.activeCaption &&
      prev.selected === next.selected &&
      prev.targetObject === next.targetObject
    ) {
      return prev;
    }
    cachedRef.current = next;
    return next;
  });
}

/**
 * Context-aware 4-5 button thumb dock. Only re-renders when dock mode or target objects change,
 * avoiding 10Hz playhead re-renders during playback.
 */
export function DesignDock({
  designId,
  canvas,
  objects,
  duration,
  selectedId,
  playhead,
  onSwap,
  onChange,
  onAddVideo,
  onAutoCaption,
  onStyleCaption,
  onToggleMute,
  onOpenMore,
  embedded = false,
}: DesignDockProps) {
  const { t } = useAppTranslate();
  const context = useDockContext(objects, selectedId, playhead, duration);
  const toolbarVariant = embedded ? "plain" : "glass";

  const moreButton = (
    <DockAction
      icon={<EllipsisIcon aria-hidden />}
      label={t("features.studio.dock.more")}
      aria-label={t("features.studio.more.title")}
      onClick={onOpenMore}
    />
  );

  if (context.activeVideo && context.activeCaption) {
    const caption = context.activeCaption;
    return (
      <Toolbar
        variant={toolbarVariant}
        aria-label={t("features.studio.editor.tools")}
      >
        <VideoRecoveryAction
          designId={designId}
          video={context.activeVideo}
          canvas={canvas}
          onSwap={onSwap}
        />
        <DockAction
          variant="tinted"
          icon={<CaptionsIcon aria-hidden />}
          label={t("features.studio.caption.style")}
          onClick={() => onStyleCaption(caption)}
        />
        <DenoiseAction
          designId={designId}
          video={context.activeVideo}
          onChange={(patch) => onChange({ ...context.activeVideo!, ...patch })}
        />
        <DockAction
          icon={<CirclePlusIcon aria-hidden />}
          label={t("features.studio.video.addNext")}
          onClick={onAddVideo}
        />
        {moreButton}
      </Toolbar>
    );
  }

  if (context.activeVideo) {
    return (
      <UncaptionedVideoDock
        designId={designId}
        video={context.activeVideo}
        canvas={canvas}
        onSwap={onSwap}
        onAutoCaption={onAutoCaption}
        onAddVideo={onAddVideo}
        onToggleMute={onToggleMute}
        onDenoise={(patch) => onChange({ ...context.activeVideo!, ...patch })}
        toolbarVariant={toolbarVariant}
        moreButton={moreButton}
      />
    );
  }

  return (
    <Toolbar
      variant={toolbarVariant}
      aria-label={t("features.studio.editor.tools")}
    >
      <DockAction
        variant="tinted"
        icon={<VideoIcon aria-hidden />}
        label={t("features.studio.editor.addVideo")}
        onClick={onAddVideo}
      />
      {moreButton}
    </Toolbar>
  );
}

function UncaptionedVideoDock({
  designId,
  video,
  canvas,
  onSwap,
  onAutoCaption,
  onAddVideo,
  onToggleMute,
  onDenoise,
  toolbarVariant = "glass",
  moreButton,
}: {
  designId: string;
  video: VideoObject;
  canvas: CanvasSize;
  onSwap: (oldId: string, object: DesignObject) => void;
  onAutoCaption: (video: VideoObject) => void;
  onAddVideo: () => void;
  onToggleMute: (video: VideoObject) => void;
  onDenoise: (patch: { denoise: boolean }) => void;
  toolbarVariant?: "glass" | "plain";
  moreButton: React.ReactNode;
}) {
  const { t } = useAppTranslate();
  const status = useMediaStatus(designId, video.mediaId);
  const unavailable = status === "missing" || status === "unsupported";
  const muted = video.volume === 0;

  return (
    <Toolbar
      variant={toolbarVariant}
      aria-label={t("features.studio.editor.tools")}
    >
      <VideoRecoveryAction
        designId={designId}
        video={video}
        canvas={canvas}
        onSwap={onSwap}
      />
      {!unavailable && video.hasAudio ? (
        <DockAction
          variant="tinted"
          className="glass-brand hover:brightness-110 active:brightness-95"
          icon={<SparklesIcon aria-hidden />}
          label={t("features.studio.caption.auto")}
          onClick={() => onAutoCaption(video)}
        />
      ) : null}
      {unavailable ? null : (
        <DenoiseAction designId={designId} video={video} onChange={onDenoise} />
      )}
      <DockAction
        icon={<CirclePlusIcon aria-hidden />}
        label={t("features.studio.video.addNext")}
        onClick={onAddVideo}
      />
      {!unavailable && video.hasAudio ? (
        <DockAction
          icon={
            muted ? <VolumeXIcon aria-hidden /> : <Volume2Icon aria-hidden />
          }
          label={t(
            muted
              ? "features.studio.video.soundOn"
              : "features.studio.video.mute",
          )}
          variant={muted ? "tinted" : "plain"}
          aria-pressed={muted}
          aria-label={t("features.studio.video.mute")}
          onClick={() => onToggleMute(video)}
        />
      ) : null}
      {moreButton}
    </Toolbar>
  );
}
