import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import {
  PlayIcon,
  VideoIcon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { backgroundCss } from "../model/background";

import type { DesignDocument } from "../model/document";
import { isVisibleAt } from "../model/timeline";
import { CanvasCaptionWordEditor } from "../objects/caption/canvas-caption-word-editor";
import type { CaptionObject } from "../objects/caption/caption-model";
import type { DesignObject } from "../objects/registry";
import { CanvasTextEditor } from "../objects/text/canvas-text-editor";
import type { TextObject } from "../objects/text/text-model";
import { useMediaStatus } from "../objects/video/use-media-status";
import type { VideoObject } from "../objects/video/video-model";
import { usePlaying } from "../hooks/use-playhead";
import { useCanvasFit } from "../hooks/use-canvas-fit";
import { useElementSize } from "../hooks/use-element-size";
import { useThumbnailCapture } from "../hooks/use-thumbnail-capture";
import { useVideoPlayback } from "../hooks/use-video-playback";
import { setCaptionPreview } from "../objects/caption/caption-preview";
import { fontEpoch, subscribeFonts } from "../objects/caption/font-registry";
import { imageEpoch, subscribeImages } from "../objects/image/image-registry";
import { deviceTier, previewCaptionFps } from "../services/engine-capability";
import { LOW_TIER_SIDE } from "../model/engine-tier";
import { CanvasOverlay } from "./canvas-overlay";
import {
  PlaySurface,
  type LiveObjectOverride,
  type PlaySurfaceHandle,
} from "./play-surface";
import { SafeZoneOverlay } from "./safe-zone-overlay";
import {
  useStudioEditor,
  type CaptionPageTarget,
} from "./studio-editor-context";
import { audibleWords } from "../objects/caption/audible-words";

export type { CaptionPageTarget };

const captionPage = (
  objects: DesignDocument["objects"],
  { captionId, startIndex, count }: CaptionPageTarget,
) => {
  const caption = objects.find(
    (object): object is CaptionObject =>
      object.kind === "caption" && object.id === captionId,
  );
  return {
    // The page's place is counted among the words still heard, as the canvas draws them.
    words: caption
      ? audibleWords(caption.words, caption.skips).slice(
          startIndex,
          startIndex + count,
        )
      : [],
    highlight: caption?.highlight,
  };
};

interface DesignCanvasProps {
  /** Hides the selection frame (e.g., on phones while styling captions or text). */
  hideSelection?: boolean;
  /** Follows the playhead clock when showing timed objects; otherwise shows all objects. */
  followPlayhead?: boolean;
  label: string;
  /** Shows the Instagram Reels / TikTok safe-zone frame over portrait videos while styling captions. */
  showSafeZone?: boolean;
  /** Shown centered over an empty canvas so first-time users know adding a video starts the flow. */
  emptyAction?: {
    title: string;
    actionLabel: string;
    onStart: () => void;
  };
}

/**
 * The canvas: a PixiJS surface sized to fit the paper, with a lightweight DOM/SVG overlay for selection,
 * dragging, resizing, rotation and snap guides.
 */
export function DesignCanvas({
  hideSelection = false,
  followPlayhead = false,
  label,
  showSafeZone = false,
  emptyAction,
}: DesignCanvasProps) {
  const { t } = useAppTranslate();
  const { state, actions, meta } = useStudioEditor();
  const { designId, canvas, playhead: clock } = meta;
  const { width, height } = canvas;
  const {
    objects,
    background,
    duration,
    selectedId,
    movingId,
    editingTextId,
    editingCaptionPage,
  } = state;
  const playhead = followPlayhead ? clock : null;
  const selected: DesignObject | undefined = hideSelection
    ? undefined
    : objects.find((object) => object.id === selectedId);
  const [areaRef, area] = useElementSize<HTMLDivElement>();
  const surfaceRef = useRef<PlaySurfaceHandle>(null);
  const liveOverrideRef = useRef<LiveObjectOverride | null>(null);
  const playing = usePlaying(clock);
  const { scale, paper, pixelRatio, previewPixelRatio } = useCanvasFit({
    area,
    width,
    height,
  });

  const repaintSurface = useCallback(() => {
    surfaceRef.current?.repaint();
  }, []);

  const onLiveTransform = useCallback((override: LiveObjectOverride | null) => {
    liveOverrideRef.current = override;
    surfaceRef.current?.repaint();
  }, []);

  // A font that became drawable (one the user brought) shows on the captions at once.
  const fonts = useSyncExternalStore(subscribeFonts, fontEpoch);
  const images = useSyncExternalStore(subscribeImages, imageEpoch);
  useEffect(() => {
    surfaceRef.current?.repaint();
  }, [fonts, images]);

  // Captions are drawn at the size they are shown at, and no more often than the playback draws them.
  useLayoutEffect(() => {
    setCaptionPreview(
      previewPixelRatio,
      1000 / previewCaptionFps(),
      deviceTier().maxSide <= LOW_TIER_SIDE,
    );
    surfaceRef.current?.repaint();
  }, [previewPixelRatio]);

  useThumbnailCapture({
    designId,
    surfaceRef,
    width,
    height,
    scale,
    objects,
    background,
    duration,
    following: playhead,
    clock,
  });
  useVideoPlayback({
    designId,
    objects,
    playhead: clock,
    timed: playhead !== null,
    duration,
    onFrame: repaintSurface,
  });

  const editingText = editingTextId
    ? objects.find(
        (object): object is TextObject =>
          object.kind === "text" && object.id === editingTextId,
      )
    : undefined;

  const activeVideo = objects.find(
    (object): object is VideoObject =>
      object.kind === "video" &&
      (!playhead || isVisibleAt(object, clock.time, duration)),
  );
  const videoStatus = useMediaStatus(designId, activeVideo?.mediaId ?? "");

  return (
    <div
      ref={areaRef}
      className="relative flex size-full items-center justify-center"
      data-testid="design-canvas-area"
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if (event.target === event.currentTarget) {
          actions.select(null);
        }
      }}
    >
      {scale > 0 ? (
        <figure
          aria-label={label}
          className="relative shadow-popover"
          style={{
            width: paper.width,
            height: paper.height,
            background: backgroundCss(background),
          }}
        >
          <PlaySurface
            ref={surfaceRef}
            objects={objects}
            background={background}
            duration={duration}
            width={width}
            height={height}
            paper={paper}
            pixelRatio={pixelRatio}
            playhead={clock}
            timed={playhead !== null}
            editingId={editingText?.id ?? null}
            liveOverrideRef={liveOverrideRef}
          />
          <CanvasOverlay
            width={width}
            height={height}
            scale={scale}
            paper={paper}
            objects={objects}
            selected={selected}
            movingId={movingId}
            editingTextId={
              editingText?.id ?? editingCaptionPage?.captionId ?? null
            }
            timed={playhead !== null}
            clock={clock}
            duration={duration}
            playing={playing}
            onSelect={actions.select}
            onObjectChange={actions.replace}
            onLiveTransform={onLiveTransform}
            onEditText={actions.editText}
            onStyleText={actions.styleText}
            onColorIcon={actions.colorIcon}
            onEditCaption={actions.editCaption}
            onStyleCaption={actions.styleCaption}
            onDeleteObject={actions.deleteObject}
            onEditCaptionPage={actions.editCaptionPage}
          />
          {showSafeZone && height > width ? <SafeZoneOverlay /> : null}
          {activeVideo && videoStatus === "missing" ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
              <div className="flex max-w-xs flex-col items-center gap-2 rounded-card glass-flat px-4 py-3 text-center shadow-popover">
                <TriangleAlertIcon
                  className="size-6 text-warning"
                  aria-hidden
                />
                <Typography variant="footnote">
                  {t("features.studio.video.missingTitle")}
                </Typography>
              </div>
            </div>
          ) : null}
          {!playhead &&
          activeVideo &&
          videoStatus !== "missing" &&
          !playing &&
          !selected &&
          !editingText &&
          !editingCaptionPage ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <Button
                type="button"
                size="icon"
                variant="glass"
                shape="pill"
                aria-label={t("features.studio.timeline.play")}
                className="pointer-events-auto size-12"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  clock.play();
                }}
              >
                <PlayIcon className="size-5" aria-hidden />
              </Button>
            </div>
          ) : null}
          {editingText ? (
            <CanvasTextEditor
              key={editingText.id}
              object={editingText}
              scale={scale}
              canvasHeight={height}
              onCommit={(text) => actions.commitText(editingText.id, text)}
              onCancel={actions.cancelEditText}
            />
          ) : null}
          {editingCaptionPage ? (
            <CanvasCaptionWordEditor
              key={`${editingCaptionPage.captionId}-page-${editingCaptionPage.startIndex}`}
              initialText={editingCaptionPage.text}
              {...captionPage(objects, editingCaptionPage)}
              box={editingCaptionPage.box}
              fontSize={editingCaptionPage.fontSize}
              scale={scale}
              paperWidth={paper.width}
              paperHeight={paper.height}
              onCommit={(text, emojis) =>
                actions.commitCaptionPage(
                  editingCaptionPage.captionId,
                  editingCaptionPage.startIndex,
                  editingCaptionPage.count,
                  text,
                  emojis,
                )
              }
              onCancel={actions.cancelEditCaptionPage}
            />
          ) : null}
        </figure>
      ) : null}
      {objects.length === 0 && emptyAction ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
          <div className="pointer-events-auto flex flex-col items-center gap-2 rounded-card glass-flat px-5 py-4 text-center shadow-popover">
            <Typography variant="subhead" weight="medium">
              {emptyAction.title}
            </Typography>
            <Button
              size="sm"
              variant="tinted"
              shape="pill"
              onClick={emptyAction.onStart}
            >
              <VideoIcon aria-hidden />
              {emptyAction.actionLabel}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
