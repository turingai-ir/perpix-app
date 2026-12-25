import {
  lazy,
  Suspense,
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  CaptionsIcon,
  CirclePlusIcon,
  PencilIcon,
  SparklesIcon,
  VideoIcon,
} from "@animateicons/react/lucide";

import { Toolbar } from "@perpix/ui/components/toolbar";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { type Playhead } from "../hooks/use-playhead";
import { resolveDockContext, type DockContext } from "../model/dock-context";
import type { CanvasSize } from "../objects/base";
import type { CaptionObject } from "../objects/caption/caption-model";
import { type DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";
import { useMediaStatus } from "../objects/video/use-media-status";
import { VideoRecoveryAction } from "../objects/video/video-recovery-action";
import { DenoiseAction } from "../objects/video/denoise-action";
import { PausesAction } from "../objects/video/pauses-action";
import { TextEditAction } from "../objects/video/text-edit/text-edit-action";
import { DockAction } from "./dock-action";
import { ObjectDock } from "./object-dock";
import { LazyModalFallback } from "@/shared/components/lazy-modal-fallback";

const TextEditPanel = lazy(() =>
  import("../objects/video/text-edit/text-edit-panel").then((module) => ({
    default: module.TextEditPanel,
  })),
);

interface DesignDockProps {
  designId: string;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  /** How long the design runs, in seconds. */
  duration: number;
  selectedId: string | null;
  playhead: Playhead;
  onSwap: (oldId: string, object: DesignObject) => void;
  onChange: (object: DesignObject, key?: string) => void;
  /** Leaves other parts out of a video (its pauses, or words cut from its text). */
  onSkip: (video: VideoObject, key?: string) => void;
  onUndo: () => void;
  onAddVideo: () => void;
  onAutoCaption: (video: VideoObject) => void;
  onStyleCaption: (caption: CaptionObject) => void;
  onEditText?: (id: string) => void;
  onStyleText: (id: string) => void;
  onColorIcon: (id: string) => void;
  onDelete: (object: DesignObject) => void;
  onDone: () => void;
  onOpenAdd: () => void;
  onOpenEdit: () => void;
  /** Omits outer toolbar glass when unified inside the bottom editor tray. */
  embedded?: boolean;
}

/** The kinds that have their own dock on a phone, once selected. */
const OWN_DOCK = new Set<string>(["text", "icon", "card", "image"]);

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
 * The dock and the video's text sheet. The sheet is kept beside the dock, not in it: picking a word moves the
 * playhead, which can change what the dock shows.
 */
export function DesignDock(props: DesignDockProps) {
  const [textOpen, setTextOpen] = useState(false);
  return (
    <>
      <DockTools {...props} onOpenText={() => setTextOpen(true)} />
      {textOpen ? (
        <Suspense fallback={<LazyModalFallback />}>
          <TextEditPanel
            designId={props.designId}
            canvas={props.canvas}
            objects={props.objects}
            playhead={props.playhead}
            onSkip={props.onSkip}
            onUndo={props.onUndo}
            onWriteWords={props.onAutoCaption}
            onClose={() => setTextOpen(false)}
          />
        </Suspense>
      ) : null}
    </>
  );
}

/**
 * Context-aware thumb dock: the next step for the video on screen, then adding and editing. Only re-renders when dock mode or target objects change,
 * avoiding 10Hz playhead re-renders during playback.
 */
function DockTools({
  onOpenText,
  designId,
  canvas,
  objects,
  duration,
  selectedId,
  playhead,
  onSwap,
  onChange,
  onSkip,
  onAddVideo,
  onAutoCaption,
  onStyleCaption,
  onEditText,
  onStyleText,
  onColorIcon,
  onDelete,
  onDone,
  onOpenAdd,
  onOpenEdit,
  embedded = false,
}: DesignDockProps & { onOpenText: () => void }) {
  const { t } = useAppTranslate();
  const context = useDockContext(objects, selectedId, playhead, duration);
  const toolbarVariant = embedded ? "plain" : "glass";
  const { md } = useViewportBreakpoint();

  const commonTools = (
    <>
      <DockAction
        icon={<CirclePlusIcon aria-hidden />}
        label={t("features.studio.dock.add")}
        onClick={onOpenAdd}
      />
      <DockAction
        icon={<PencilIcon aria-hidden />}
        label={t("features.studio.dock.edit")}
        onClick={onOpenEdit}
      />
    </>
  );

  const { selected } = context;
  if (!md && selected && OWN_DOCK.has(selected.kind)) {
    return (
      <ObjectDock
        object={selected}
        variant={toolbarVariant}
        onEditText={onEditText}
        onStyleText={onStyleText}
        onColorIcon={onColorIcon}
        onDelete={onDelete}
        onDone={onDone}
        onOpenAdd={onOpenAdd}
        onOpenEdit={onOpenEdit}
      />
    );
  }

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
          variant="accent"
          icon={<CaptionsIcon aria-hidden />}
          label={t("features.studio.caption.style")}
          onClick={() => onStyleCaption(caption)}
        />
        <DenoiseAction
          designId={designId}
          video={context.activeVideo}
          onChange={(patch) => onChange({ ...context.activeVideo!, ...patch })}
        />
        <TextEditAction video={context.activeVideo} onOpen={onOpenText} />
        <PausesAction
          key={context.activeVideo.id}
          designId={designId}
          video={context.activeVideo}
          onSkip={onSkip}
        />
        {commonTools}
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
        onDenoise={(patch) => onChange({ ...context.activeVideo!, ...patch })}
        onSkip={onSkip}
        onOpenText={onOpenText}
        toolbarVariant={toolbarVariant}
        commonTools={commonTools}
      />
    );
  }

  return (
    <Toolbar
      variant={toolbarVariant}
      aria-label={t("features.studio.editor.tools")}
    >
      <DockAction
        variant="accent"
        icon={<VideoIcon aria-hidden />}
        label={t("features.studio.editor.addVideo")}
        onClick={onAddVideo}
      />
      {commonTools}
    </Toolbar>
  );
}

function UncaptionedVideoDock({
  designId,
  video,
  canvas,
  onSwap,
  onAutoCaption,
  onDenoise,
  onSkip,
  onOpenText,
  toolbarVariant = "glass",
  commonTools,
}: {
  designId: string;
  video: VideoObject;
  canvas: CanvasSize;
  onSwap: (oldId: string, object: DesignObject) => void;
  onAutoCaption: (video: VideoObject) => void;
  onDenoise: (patch: { denoise: boolean }) => void;
  onSkip: (video: VideoObject) => void;
  onOpenText: () => void;
  toolbarVariant?: "glass" | "plain";
  commonTools: ReactNode;
}) {
  const { t } = useAppTranslate();
  const status = useMediaStatus(designId, video.mediaId);
  const unavailable = status === "missing" || status === "unsupported";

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
          label={t("features.studio.caption.autoShort")}
          aria-label={t("features.studio.caption.auto")}
          onClick={() => onAutoCaption(video)}
        />
      ) : null}
      {unavailable ? null : (
        <>
          <DenoiseAction
            designId={designId}
            video={video}
            onChange={onDenoise}
          />
          <TextEditAction video={video} onOpen={onOpenText} />
          <PausesAction
            key={video.id}
            designId={designId}
            video={video}
            onSkip={onSkip}
          />
        </>
      )}
      {commonTools}
    </Toolbar>
  );
}
