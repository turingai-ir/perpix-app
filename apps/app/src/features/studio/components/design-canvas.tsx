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
import { backgroundCss, type Background } from "../model/background";

import type { DesignDocument } from "../model/document";
import { isVisibleAt } from "../model/timeline";
import { CanvasCaptionWordEditor } from "../objects/caption/canvas-caption-word-editor";
import type { CaptionObject } from "../objects/caption/caption-model";
import type { EmojiPicks } from "../objects/caption/caption-words";
import type { IconObject } from "../objects/icon/icon-model";
import type { DesignObject } from "../objects/registry";
import { CanvasTextEditor } from "../objects/text/canvas-text-editor";
import type { TextObject } from "../objects/text/text-model";
import { useMediaStatus } from "../objects/video/use-media-status";
import type { VideoObject } from "../objects/video/video-model";
import type { Playhead } from "../hooks/use-playhead";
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
import { audibleWords } from "../objects/caption/audible-words";

export interface CaptionPageTarget {
  captionId: string;
  startIndex: number;
  count: number;
  text: string;
  box: { x: number; y: number; width: number; height: number };
  fontSize: number;
}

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
  /** The design on the canvas: its videos' files are kept with it. */
  designId: string;
  width: number;
  height: number;
  objects: DesignDocument["objects"];
  selected: DesignObject | undefined;
  /** The video that may be dragged, if the user turned its move button on. */
  movingId: string | null;
  editingTextId?: string | null;
  onEditText?: (id: string) => void;
  onCommitText?: (id: string, text: string) => void;
  onCancelEditText?: () => void;
  editingCaptionPage?: CaptionPageTarget | null;
  onEditCaptionPage?: (hit: CaptionPageTarget) => void;
  onCommitCaptionPage?: (
    captionId: string,
    startIndex: number,
    count: number,
    text: string,
    emojis: EmojiPicks,
  ) => void;
  onCancelEditCaptionPage?: () => void;
  onEditCaption?: (caption: CaptionObject) => void;
  onStyleCaption?: (caption: CaptionObject) => void;
  onStyleText?: (object: { id: string }) => void;
  onColorIcon?: (icon: IconObject) => void;
  onDeleteObject?: (object: DesignObject) => void;
  onSelect: (id: string | null) => void;
  onObjectChange: (object: DesignObject) => void;
  label: string;
  background: Background;
  /** The time the design is at: only the objects that are on at that time are shown. Without one, all are. */
  playhead: Playhead | null;
  /** The editor's playhead even while the canvas does not follow it, for the videos' sound in a preview. */
  clock: Playhead;
  /** How long the design runs, in seconds. */
  duration: number;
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
  designId,
  width,
  height,
  objects,
  selected,
  movingId,
  editingTextId,
  onEditText,
  onCommitText,
  onCancelEditText,
  editingCaptionPage,
  onEditCaptionPage,
  onCommitCaptionPage,
  onCancelEditCaptionPage,
  onEditCaption,
  onStyleCaption,
  onStyleText,
  onColorIcon,
  onDeleteObject,
  onSelect,
  onObjectChange,
  label,
  background,
  playhead,
  clock,
  duration,
  showSafeZone = false,
  emptyAction,
}: DesignCanvasProps) {
  const { t } = useAppTranslate();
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
          onSelect(null);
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
            onSelect={onSelect}
            onObjectChange={onObjectChange}
            onLiveTransform={onLiveTransform}
            onEditText={onEditText}
            onStyleText={onStyleText}
            onColorIcon={onColorIcon}
            onEditCaption={onEditCaption}
            onStyleCaption={onStyleCaption}
            onDeleteObject={onDeleteObject}
            onEditCaptionPage={onEditCaptionPage}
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
          {editingText && onCommitText && onCancelEditText ? (
            <CanvasTextEditor
              key={editingText.id}
              object={editingText}
              scale={scale}
              canvasHeight={height}
              onCommit={(text) => onCommitText(editingText.id, text)}
              onCancel={onCancelEditText}
            />
          ) : null}
          {editingCaptionPage &&
          onCommitCaptionPage &&
          onCancelEditCaptionPage ? (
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
                onCommitCaptionPage(
                  editingCaptionPage.captionId,
                  editingCaptionPage.startIndex,
                  editingCaptionPage.count,
                  text,
                  emojis,
                )
              }
              onCancel={onCancelEditCaptionPage}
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
