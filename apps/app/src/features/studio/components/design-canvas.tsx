import { useCallback, useLayoutEffect, useRef } from "react";
import {
  PlayIcon,
  VideoCameraIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { backgroundCss, type Background } from "../model/background";

import type { DesignDocument } from "../model/document";
import { isVisibleAt } from "../model/timeline";
import { CanvasCaptionWordEditor } from "../objects/caption/canvas-caption-word-editor";
import type { CaptionObject } from "../objects/caption/caption-model";
import { captionWordAt } from "../objects/caption/caption-painter";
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
import { previewCaptionFps } from "../services/engine-capability";
import { CanvasOverlay } from "./canvas-overlay";
import {
  PlaySurface,
  type LiveObjectOverride,
  type PlaySurfaceHandle,
} from "./play-surface";

export interface CaptionWordTarget {
  captionId: string;
  wordIndex: number;
  box: { x: number; y: number; width: number; height: number };
  fontSize: number;
}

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
  editingCaptionWord?: CaptionWordTarget | null;
  onEditCaptionWord?: (hit: CaptionWordTarget) => void;
  onStepCaptionWord?: (
    captionId: string,
    wordIndex: number,
    delta: -1 | 1,
    draft: string,
  ) => void;
  onCommitCaptionWord?: (
    captionId: string,
    wordIndex: number,
    text: string,
  ) => void;
  onCancelEditCaptionWord?: () => void;
  onEditCaption?: (caption: CaptionObject) => void;
  onStyleCaption?: (caption: CaptionObject) => void;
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
  editingCaptionWord,
  onEditCaptionWord,
  onStepCaptionWord,
  onCommitCaptionWord,
  onCancelEditCaptionWord,
  onEditCaption,
  onStyleCaption,
  onDeleteObject,
  onSelect,
  onObjectChange,
  label,
  background,
  playhead,
  clock,
  duration,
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
    playing,
  });

  const repaintSurface = useCallback(() => {
    surfaceRef.current?.repaint();
  }, []);

  const onLiveTransform = useCallback(
    (override: LiveObjectOverride | null) => {
      liveOverrideRef.current = override;
      surfaceRef.current?.repaint();
    },
    [],
  );

  // Captions are drawn at the size they are shown at, and no more often than the playback draws them.
  useLayoutEffect(() => {
    setCaptionPreview(previewPixelRatio, 1000 / previewCaptionFps());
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

  const editingCaption = editingCaptionWord
    ? objects.find(
        (object): object is CaptionObject =>
          object.kind === "caption" &&
          object.id === editingCaptionWord.captionId,
      )
    : undefined;
  const editingWord =
    editingCaption && editingCaptionWord
      ? editingCaption.words[editingCaptionWord.wordIndex]
      : undefined;

  const hasCaptions = objects.some((object) => object.kind === "caption");
  const activeVideo = objects.find(
    (object): object is VideoObject =>
      object.kind === "video" &&
      (!playhead || isVisibleAt(object, clock.time, duration)),
  );
  const videoStatus = useMediaStatus(designId, activeVideo?.mediaId ?? "");

  const hitCaptionWord = (
    canvasX: number,
    canvasY: number,
    renderIfNeeded: boolean,
  ): CaptionWordTarget | null => {
    if (!scale || !hasCaptions) return null;
    for (let i = objects.length - 1; i >= 0; i -= 1) {
      const object = objects[i];
      if (!object || object.kind !== "caption") continue;
      if (playhead && !isVisibleAt(object, clock.time, duration)) continue;
      const hit = captionWordAt(
        object,
        clock.time,
        canvasX,
        canvasY,
        renderIfNeeded,
      );
      if (hit) {
        return {
          captionId: object.id,
          wordIndex: hit.index,
          box: hit.box,
          fontSize: hit.fontSize,
        };
      }
    }
    return null;
  };

  return (
    <div
      ref={areaRef}
      className="relative flex size-full items-center justify-center"
      data-testid="design-canvas-area"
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
            editingTextId={editingText?.id ?? (editingCaptionWord ? editingCaptionWord.captionId : null)}
            timed={playhead !== null}
            clock={clock}
            duration={duration}
            playing={playing}
            onSelect={onSelect}
            onObjectChange={onObjectChange}
            onLiveTransform={onLiveTransform}
            onEditText={onEditText}
            onEditCaption={onEditCaption}
            onStyleCaption={onStyleCaption}
            onDeleteObject={onDeleteObject}
            hitCaptionWord={hitCaptionWord}
            onEditCaptionWord={onEditCaptionWord}
          />
          {activeVideo && videoStatus === "missing" ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
              <div className="flex max-w-xs flex-col items-center gap-2 rounded-card glass px-4 py-3 text-center shadow-popover">
                <WarningIcon
                  className="size-6 text-warning"
                  aria-hidden
                />
                <Typography variant="footnote" weight="medium">
                  {t("features.studio.video.missingTitle")}
                </Typography>
              </div>
            </div>
          ) : null}
          {activeVideo &&
          videoStatus !== "missing" &&
          !playing &&
          !selected &&
          !editingText &&
          !editingCaptionWord ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-background/60 text-foreground shadow-popover backdrop-blur-sm">
                <PlayIcon weight="fill" className="size-5" aria-hidden />
              </span>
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
          {editingCaptionWord &&
          editingWord &&
          onCommitCaptionWord &&
          onCancelEditCaptionWord ? (
            <CanvasCaptionWordEditor
              key={`${editingCaptionWord.captionId}-${editingCaptionWord.wordIndex}`}
              initialText={editingWord.text}
              box={editingCaptionWord.box}
              fontSize={editingCaptionWord.fontSize}
              scale={scale}
              paperWidth={paper.width}
              paperHeight={paper.height}
              canPrev={editingCaptionWord.wordIndex > 0}
              canNext={
                editingCaption !== undefined &&
                editingCaptionWord.wordIndex < editingCaption.words.length - 1
              }
              onStep={
                onStepCaptionWord
                  ? (delta, draft) =>
                      onStepCaptionWord(
                        editingCaptionWord.captionId,
                        editingCaptionWord.wordIndex,
                        delta,
                        draft,
                      )
                  : undefined
              }
              onCommit={(text) =>
                onCommitCaptionWord(
                  editingCaptionWord.captionId,
                  editingCaptionWord.wordIndex,
                  text,
                )
              }
              onCancel={onCancelEditCaptionWord}
            />
          ) : null}
        </figure>
      ) : null}
      {objects.length === 0 && emptyAction ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
          <div className="pointer-events-auto flex flex-col items-center gap-2 rounded-card glass px-5 py-4 text-center shadow-popover">
            <Typography variant="subhead" weight="medium">
              {emptyAction.title}
            </Typography>
            <Button
              size="sm"
              variant="tinted"
              shape="pill"
              onClick={emptyAction.onStart}
            >
              <VideoCameraIcon aria-hidden />
              {emptyAction.actionLabel}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
