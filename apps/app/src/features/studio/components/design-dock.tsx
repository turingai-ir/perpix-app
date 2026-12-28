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
import { useAppTranslate } from "@/shared/hooks";
import { type Playhead } from "../hooks/use-playhead";
import { resolveDockContext, type DockContext } from "../model/dock-context";
import type { CanvasSize } from "../objects/base";
import { type DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";
import { useMediaStatus } from "../objects/video/use-media-status";
import { VideoRecoveryAction } from "../objects/video/video-recovery-action";
import { DenoiseAction } from "../objects/video/denoise-action";
import type { TextEditView } from "../objects/video/text-edit/text-edit-panel";
import { TrimAction } from "../objects/video/trim-action";
import { DockAction } from "./dock-action";
import { useStudioEditor } from "./studio-editor-context";
import { LazyModalFallback } from "@/shared/components/lazy-modal-fallback";

const TextEditPanel = lazy(() =>
  import("../objects/video/text-edit/text-edit-panel").then((module) => ({
    default: module.TextEditPanel,
  })),
);

interface DesignDockProps {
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
 * The dock and the video's text sheet. The sheet is kept beside the dock, not in it: picking a word moves the
 * playhead, which can change what the dock shows.
 */
export function DesignDock({ embedded = false }: DesignDockProps) {
  const { state, actions, meta } = useStudioEditor();
  const [textView, setTextView] = useState<TextEditView | null>(null);
  return (
    <>
      <DockTools embedded={embedded} onOpenText={setTextView} />
      {textView ? (
        <Suspense fallback={<LazyModalFallback />}>
          <TextEditPanel
            initialView={textView}
            designId={meta.designId}
            canvas={meta.canvas}
            objects={state.objects}
            playhead={meta.playhead}
            onSkip={actions.skipParts}
            onUndo={actions.undo}
            onWriteWords={actions.autoCaption}
            onFixCaption={(captionId) => {
              const target = state.objects.find(
                (object) => object.kind === "caption" && object.id === captionId,
              );
              if (target?.kind === "caption") actions.editCaption(target);
            }}
            onClose={() => setTextView(null)}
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
  embedded,
  onOpenText,
}: {
  embedded: boolean;
  onOpenText: (view: TextEditView) => void;
}) {
  const { t } = useAppTranslate();
  const { state, actions, meta } = useStudioEditor();
  const { designId, canvas, playhead } = meta;
  const { objects, duration, selectedId } = state;
  const context = useDockContext(objects, selectedId, playhead, duration);
  const toolbarVariant = embedded ? "plain" : "glass";

  const commonTools = (
    <>
      <DockAction
        icon={<CirclePlusIcon aria-hidden />}
        label={t("features.studio.dock.add")}
        onClick={actions.openAdd}
      />
      <DockAction
        icon={<PencilIcon aria-hidden />}
        label={t("features.studio.dock.edit")}
        onClick={actions.openEdit}
      />
    </>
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
          onSwap={actions.swap}
        />
        <DockAction
          variant="accent"
          icon={<CaptionsIcon aria-hidden />}
          label={t("features.studio.caption.style")}
          onClick={() => actions.styleCaption(caption)}
        />
        <TrimAction
          key={context.activeVideo.id}
          designId={designId}
          video={context.activeVideo}
          captionWords={caption.words}
          onSkip={actions.skipParts}
          onOpenText={onOpenText}
        />
        <DenoiseAction
          designId={designId}
          video={context.activeVideo}
          onChange={(patch) =>
            actions.replace({ ...context.activeVideo!, ...patch })
          }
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
        onSwap={actions.swap}
        onAutoCaption={actions.autoCaption}
        onDenoise={(patch) =>
          actions.replace({ ...context.activeVideo!, ...patch })
        }
        onSkip={actions.skipParts}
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
        onClick={actions.addVideo}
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
  onOpenText: (view: TextEditView) => void;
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
          <TrimAction
            key={video.id}
            designId={designId}
            video={video}
            onSkip={onSkip}
            onOpenText={onOpenText}
          />
          <DenoiseAction
            designId={designId}
            video={video}
            onChange={onDenoise}
          />
        </>
      )}
      {commonTools}
    </Toolbar>
  );
}
