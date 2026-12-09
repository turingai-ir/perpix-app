import { useCallback, useState, type ReactNode } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { useClipActions } from "../hooks/use-clip-actions";
import { useDeleteKey } from "../hooks/use-delete-key";
import { useDesignDocument } from "../hooks/use-design-document";
import { useExportCapabilities } from "../hooks/use-export-capabilities";
import { useHistoryKeys } from "../hooks/use-history-keys";
import { usePlayhead, usePlaying } from "../hooks/use-playhead";
import { useVideoExport } from "../hooks/use-video-export";
import { captionsOfVideo, isLinked } from "../model/caption-link";
import type { Design } from "../model/design";
import { resolveDockContext } from "../model/dock-context";
import type { DesignDocument } from "../model/document";
import { isExportFps, type ExportFps } from "../model/export-capability";
import {
  DEFAULT_CLIP,
  MAX_DURATION,
  endOf,
  isVisibleAt,
  roundTime,
  timingAt,
  type Timing,
} from "../model/timeline";
import { timelinePanelHeight } from "../model/timeline-layout";
import { AutoCaptionPanel } from "../objects/caption/auto-caption-button";
import { CaptionEditPanel } from "../objects/caption/caption-edit-panel";
import type { CaptionObject } from "../objects/caption/caption-model";
import { CaptionStylePanel } from "../objects/caption/caption-style-panel";
import { setWordText, wordDesignTime } from "../objects/caption/caption-words";
import type { CaptionWordTarget } from "./design-canvas";
import { withTiming, type DesignObject } from "../objects/registry";
import { createTextObject, heightFor } from "../objects/text/text-model";
import type { VideoObject } from "../objects/video/video-model";
import {
  rememberExportQuality,
  storedExportQuality,
} from "../services/export-quality-pref";
import { AddObjectPanels } from "./add-object-panels";
import { AnimationPanel } from "./animation-panel";
import { CollapsedTransport } from "./collapsed-transport";
import { DesignCanvas } from "./design-canvas";
import { DesignDock } from "./design-dock";
import { EditorActions } from "./editor-actions";
import { ExportPanel } from "./export-panel";
import { ExportResultPanel } from "./export-result-panel";
import { MoreToolsPanel } from "./more-tools-panel";
import { PerfOverlay } from "./perf-overlay";
import { PERF_WANTED } from "../services/playback-stats";
import { StudioScreen } from "./studio-screen";
import { TimelinePanel } from "./timeline-panel";
import { TimingPanel } from "./timing-panel";

interface DesignEditorProps {
  design: Design;
  /** The link back to the list, sitting at the leading edge of the top bar. */
  back: ReactNode;
  /** An unsaved document from an earlier visit, to continue from instead of the saved one. */
  restored?: DesignDocument;
  /** Object to pre-select on first open (e.g. a video a new project started with). */
  initialSelectedId?: string;
}

const TIMELINE_KEY = "studio-v3:timeline";

/** Full timeline starts collapsed so users begin with the touch scrubber; explicit opens persist. */
const timelineWanted = () => {
  try {
    const chosen = localStorage.getItem(TIMELINE_KEY);
    if (chosen) return chosen === "open";
  } catch {
    // Storage is not available: the default applies.
  }
  return false;
};

const rememberTimeline = (open: boolean) => {
  try {
    localStorage.setItem(TIMELINE_KEY, open ? "open" : "closed");
  } catch {
    // Storage is not available: the choice lasts until the page is left.
  }
};

/**
 * The unified native-feeling captioning editor: canvas, guided auto-caption -> style -> word-edit
 * panels, context-aware bottom dock, collapsible scrubber/timeline, and simplified export.
 */
export function DesignEditor({
  design,
  back,
  restored,
  initialSelectedId,
}: DesignEditorProps) {
  const { t } = useAppTranslate();
  const editing = useDesignDocument(design, restored);
  const { document, replace, undo, redo } = editing;
  useHistoryKeys({ undo, redo });
  const videoExport = useVideoExport();
  const [exportOpen, setExportOpen] = useState(false);
  const [exportQuality, setExportQuality] = useState(storedExportQuality);
  const [exportFps, setExportFps] = useState<ExportFps>(() =>
    isExportFps(document.fps) ? document.fps : 30,
  );
  const capabilities = useExportCapabilities(
    exportOpen,
    design.width,
    design.height,
  );
  const playhead = usePlayhead(document.duration);
  const playing = usePlaying(playhead);
  const [quickCaptionOpen, setQuickCaptionOpen] = useState(false);
  const [stylingCaptionId, setStylingCaptionId] = useState<string | null>(null);
  const [styleAfterCreated, setStyleAfterCreated] = useState(false);
  const [editingCaptionId, setEditingCaptionId] = useState<string | null>(null);
  const [editingCaptionWord, setEditingCaptionWord] =
    useState<CaptionWordTarget | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [timingOpen, setTimingOpen] = useState(false);
  const [animationOpen, setAnimationOpen] = useState(false);
  const [timelineOpen, setTimelineOpen] = useState(timelineWanted);
  const [addTiming, setAddTiming] = useState<Timing>(() =>
    timingAt(0, document.duration),
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    () => initialSelectedId ?? null,
  );
  const [movingId, setMovingId] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const uncaptionedVideos = document.objects.filter(
    (object): object is VideoObject =>
      object.kind === "video" &&
      object.hasAudio &&
      captionsOfVideo(document.objects, object.id).length === 0,
  );
  const uncaptionedVideo =
    uncaptionedVideos.find((video) => video.id === selectedId) ??
    uncaptionedVideos.find((video) =>
      isVisibleAt(video, playhead.time, document.duration),
    ) ??
    uncaptionedVideos[0];

  const clips = document.objects.filter((object) => !isLinked(object));
  const selected = document.objects.find((object) => object.id === selectedId);
  const activeContext = resolveDockContext(
    document.objects,
    selectedId,
    playhead.time,
  );
  const targetObject = activeContext.targetObject;
  const stylingCaption = document.objects.find(
    (object): object is CaptionObject =>
      object.kind === "caption" && object.id === stylingCaptionId,
  );
  const editingCaption = document.objects.find(
    (object): object is CaptionObject =>
      object.kind === "caption" && object.id === editingCaptionId,
  );

  const create = (object: DesignObject) => {
    editing.add(object);
    setSelectedId((isLinked(object) && object.videoId) || object.id);
    if (object.kind === "video") playhead.seek(object.start);
  };
  const swap = (oldId: string, next: DesignObject) => {
    editing.swap(oldId, next);
    setSelectedId((isLinked(next) && next.videoId) || next.id);
  };
  const selectFromTimeline = (id: string) => {
    setSelectedId(id);
    const object = document.objects.find((candidate) => candidate.id === id);
    if (object && !isVisibleAt(object, playhead.time, document.duration)) {
      playhead.seek(object.start);
    }
  };
  const toggleTimeline = () => {
    playhead.pause();
    rememberTimeline(!timelineOpen);
    setTimelineOpen(!timelineOpen);
  };
  const nudgeTarget = (timing: Timing) => {
    if (!targetObject) return;
    const next = withTiming(targetObject, timing);
    replace(next, `nudge:${targetObject.id}`);
    if (!isVisibleAt(next, playhead.time, document.duration)) {
      playhead.seek(timing.start);
    }
  };
  const removeTarget = (target: DesignObject | undefined = selected) => {
    if (!target) return;
    editing.remove(target.id);
    if (selectedId === target.id) setSelectedId(null);
  };
  useDeleteKey(() => removeTarget(selected));
  const clipActions = useClipActions({
    selected: targetObject ?? undefined,
    count: document.objects.length,
    layerOf: (id) => document.objects.findIndex((object) => object.id === id),
    playhead,
    split: editing.split,
    duplicate: editing.duplicate,
    moveToLayer: editing.moveToLayer,
    resize: editing.resize,
    select: setSelectedId,
    enabled: timelineOpen,
  });

  const openAddPanel = (kind: string) => {
    if (kind === "text") {
      playhead.pause();
      const created = createTextObject(
        "",
        design,
        timingAt(playhead.time, document.duration),
      );
      create(created);
      setEditingTextId(created.id);
      return;
    }
    if (kind === "video") {
      const videos = document.objects.filter(
        (object): object is VideoObject => object.kind === "video",
      );
      if (videos.length > 0) {
        const lastEnd = roundTime(Math.max(...videos.map(endOf)));
        setAddTiming(
          lastEnd < MAX_DURATION - 0.5
            ? { start: lastEnd, duration: DEFAULT_CLIP }
            : timingAt(playhead.time, document.duration),
        );
        setAdding(kind);
        return;
      }
    }
    setAddTiming(timingAt(playhead.time, document.duration));
    setAdding(kind);
  };

  const commitText = (id: string, text: string) => {
    setEditingTextId(null);
    const current = document.objects.find(
      (object) => object.id === id && object.kind === "text",
    );
    if (!current || current.kind !== "text") return;
    if (text.trim().length === 0) {
      if (current.text.trim().length === 0) removeTarget(current);
      return;
    }
    replace({
      ...current,
      text,
      height: heightFor(text, current.fontSize, current.width, current.weight),
    });
  };

  const cancelEditText = () => {
    if (!editingTextId) return;
    const current = document.objects.find(
      (object) => object.id === editingTextId && object.kind === "text",
    );
    setEditingTextId(null);
    if (current?.kind === "text" && current.text.trim().length === 0) {
      removeTarget(current);
    }
  };

  const commitCaptionWord = (
    captionId: string,
    wordIndex: number,
    text: string,
  ) => {
    setEditingCaptionWord(null);
    const trimmed = text.trim();
    if (!trimmed) return;
    const caption = document.objects.find(
      (object): object is CaptionObject =>
        object.kind === "caption" && object.id === captionId,
    );
    if (!caption) return;
    replace({
      ...caption,
      words: setWordText(caption.words, wordIndex, trimmed),
    });
  };

  const stepCaptionWord = (
    captionId: string,
    wordIndex: number,
    delta: -1 | 1,
    draft: string,
  ) => {
    const caption = document.objects.find(
      (object): object is CaptionObject =>
        object.kind === "caption" && object.id === captionId,
    );
    if (!caption) return;
    const trimmed = draft.trim();
    const updatedWords = trimmed
      ? setWordText(caption.words, wordIndex, trimmed)
      : caption.words;
    if (trimmed) {
      replace({ ...caption, words: updatedWords });
    }
    const nextIndex = wordIndex + delta;
    const target = updatedWords[nextIndex];
    if (!target) {
      setEditingCaptionWord(null);
      return;
    }
    playhead.pause();
    playhead.seek(wordDesignTime(target, caption));
    setEditingCaptionWord((prev) =>
      prev
        ? { ...prev, wordIndex: nextIndex }
        : {
            captionId,
            wordIndex: nextIndex,
            box: { x: caption.x - 40, y: caption.y - 20, width: 80, height: 40 },
            fontSize: 32,
          },
    );
  };

  const handleEditText = useCallback(
    (id: string) => {
      playhead.pause();
      setEditingCaptionWord(null);
      setSelectedId(id);
      setEditingTextId(id);
    },
    [playhead],
  );

  const hasVideo = document.objects.some((object) => object.kind === "video");
  const halfSheetOpen = Boolean(
    stylingCaption ||
    editingCaption ||
    animationOpen ||
    timingOpen ||
    exportOpen,
  );

  return (
    <StudioScreen
      title={design.title}
      leading={back}
      canvasBusy={playing}
      halfSheetOpen={halfSheetOpen}
      action={
        <EditorActions
          status={editing.status}
          onRetry={editing.retry}
          canUndo={editing.canUndo}
          canRedo={editing.canRedo}
          onUndo={undo}
          onRedo={redo}
          exportPercent={videoExport.percent}
          onExport={() => setExportOpen(true)}
          onCancelExport={() => {
            videoExport.cancel();
            setExportOpen(false);
          }}
        />
      }
      footer={
        <DesignDock
          designId={design.uuid}
          canvas={design}
          objects={document.objects}
          selectedId={selectedId}
          playhead={playhead}
          moving={targetObject?.id === movingId}
          onToggleMove={() =>
            setMovingId((id) =>
              id === targetObject?.id ? null : (targetObject?.id ?? null),
            )
          }
          onAdd={create}
          onSwap={swap}
          onChange={replace}
          onAddVideo={() => openAddPanel("video")}
          onAutoCaption={(video) => {
            setSelectedId(video.id);
            if (!isVisibleAt(video, playhead.time, document.duration)) {
              playhead.seek(video.start);
            }
            setQuickCaptionOpen(true);
          }}
          onStyleCaption={(caption) => {
            setStyleAfterCreated(false);
            setStylingCaptionId(caption.id);
          }}
          onEditCaption={(caption) => setEditingCaptionId(caption.id)}
          onEditText={handleEditText}
          onToggleMute={(video) =>
            replace({ ...video, volume: video.volume === 0 ? 1 : 0 })
          }
          onOpenMore={() => setMoreOpen(true)}
          onDelete={() => removeTarget(selected)}
          onDeselect={() => setSelectedId(null)}
        />
      }
      fill
      panel={
        timelineOpen || document.objects.length > 0 ? (
          <>
            {timelineOpen ? (
              <TimelinePanel
                designId={design.uuid}
                objects={clips}
                duration={document.duration}
                selectedId={selectedId}
                playhead={playhead}
                onSelect={selectFromTimeline}
                onChange={replace}
                onDurationChange={editing.changeDuration}
                actions={clipActions}
              />
            ) : null}
            <CollapsedTransport
              playhead={playhead}
              duration={document.duration}
              timelineOpen={timelineOpen}
              onToggleTimeline={toggleTimeline}
            />
          </>
        ) : undefined
      }
      panelHeight={
        timelineOpen
          ? timelinePanelHeight(clips.length) + 48 + 8
          : document.objects.length > 0
            ? 48
            : 0
      }
    >
      <DesignCanvas
        designId={design.uuid}
        width={design.width}
        height={design.height}
        objects={document.objects}
        selected={selected}
        movingId={movingId}
        editingTextId={editingTextId}
        onEditText={handleEditText}
        onCommitText={commitText}
        onCancelEditText={cancelEditText}
        editingCaptionWord={editingCaptionWord}
        onEditCaptionWord={(hit) => {
          playhead.pause();
          setEditingTextId(null);
          setEditingCaptionWord(hit);
        }}
        onStepCaptionWord={stepCaptionWord}
        onCommitCaptionWord={commitCaptionWord}
        onCancelEditCaptionWord={() => setEditingCaptionWord(null)}
        onEditCaption={(caption) => {
          playhead.pause();
          setEditingCaptionWord(null);
          setEditingCaptionId(caption.id);
        }}
        onStyleCaption={(caption) => {
          setEditingCaptionWord(null);
          setStyleAfterCreated(false);
          setStylingCaptionId(caption.id);
        }}
        onDeleteObject={(object) => {
          setEditingCaptionWord(null);
          removeTarget(object);
        }}
        onSelect={(id) => {
          if (id !== editingTextId) setEditingTextId(null);
          setEditingCaptionWord(null);
          setSelectedId(id);
        }}
        onObjectChange={replace}
        label={t("features.studio.editor.canvas")}
        background={document.background}
        playhead={hasVideo || timelineOpen || playing ? playhead : null}
        clock={playhead}
        duration={document.duration}
        emptyAction={{
          title: t("features.studio.editor.emptyStartTitle"),
          actionLabel: t("features.studio.editor.emptyStartAction"),
          onStart: () => openAddPanel("video"),
        }}
      />
      <ExportPanel
        open={exportOpen && videoExport.result === null}
        onOpenChange={setExportOpen}
        width={design.width}
        height={design.height}
        duration={document.duration}
        hasSound={document.objects.some(
          (object) =>
            object.kind === "video" && object.hasAudio && object.volume > 0,
        )}
        percent={videoExport.percent}
        capabilities={capabilities}
        fps={exportFps}
        onFpsChange={setExportFps}
        quality={exportQuality}
        onQualityChange={(quality) => {
          rememberExportQuality(quality);
          setExportQuality(quality);
        }}
        onStart={() =>
          void videoExport.start({
            designId: design.uuid,
            title: design.title,
            width: design.width,
            height: design.height,
            document,
            quality: exportQuality,
            fps: exportFps,
          })
        }
        onCancel={() => {
          videoExport.cancel();
          setExportOpen(false);
        }}
      />
      <ExportResultPanel
        video={videoExport.result}
        onClose={() => {
          setExportOpen(false);
          videoExport.dismissResult();
        }}
      />
      <AddObjectPanels
        adding={adding}
        onAddingChange={setAdding}
        designId={design.uuid}
        canvas={design}
        timing={addTiming}
        onCreate={create}
        background={document.background}
        onBackgroundChange={editing.changeBackground}
      />
      {uncaptionedVideo ? (
        <AutoCaptionPanel
          video={uncaptionedVideo}
          candidates={uncaptionedVideos}
          onSelectVideo={(video) => {
            setSelectedId(video.id);
            playhead.seek(video.start);
          }}
          designId={design.uuid}
          canvas={design}
          objects={document.objects}
          open={quickCaptionOpen}
          onOpenChange={setQuickCaptionOpen}
          onAdd={create}
          onCreated={(captionId) => {
            setStyleAfterCreated(true);
            setStylingCaptionId(captionId);
          }}
        />
      ) : null}
      {stylingCaption ? (
        <CaptionStylePanel
          open
          onOpenChange={(open) => {
            if (!open) setStylingCaptionId(null);
          }}
          object={stylingCaption}
          canvas={{ width: design.width, height: design.height }}
          subtitle={
            styleAfterCreated
              ? t("features.studio.caption.styleAfterCreated")
              : undefined
          }
          onEditWords={() => {
            const id = stylingCaption.id;
            setStylingCaptionId(null);
            setEditingCaptionId(id);
          }}
          onChange={(patch) => replace({ ...stylingCaption, ...patch })}
        />
      ) : null}
      {editingCaption ? (
        <CaptionEditPanel
          open
          onOpenChange={(open) => {
            if (!open) setEditingCaptionId(null);
          }}
          words={editingCaption.words}
          caption={editingCaption}
          playhead={playhead}
          onChange={(words) => replace({ ...editingCaption, words })}
        />
      ) : null}
      <MoreToolsPanel
        open={moreOpen}
        onOpenChange={setMoreOpen}
        targetObject={targetObject}
        playheadTime={playhead.time}
        moving={targetObject?.id === movingId}
        onToggleMove={() =>
          setMovingId((id) =>
            id === targetObject?.id ? null : (targetObject?.id ?? null),
          )
        }
        onToggleMute={() => {
          if (targetObject?.kind === "video") {
            replace({
              ...targetObject,
              volume: targetObject.volume === 0 ? 1 : 0,
            });
          }
        }}
        clipActions={clipActions}
        timelineOpen={timelineOpen}
        onToggleTimeline={toggleTimeline}
        onOpenTiming={() => setTimingOpen(true)}
        onOpenAnimation={() => setAnimationOpen(true)}
        onDeleteTarget={() => removeTarget(targetObject ?? undefined)}
        onAddKind={openAddPanel}
      />
      {targetObject ? (
        <>
          <TimingPanel
            open={timingOpen}
            onOpenChange={setTimingOpen}
            hideTrigger
            timing={{
              start: targetObject.start,
              duration: targetObject.duration,
            }}
            total={document.duration}
            onChange={nudgeTarget}
          />
          <AnimationPanel
            open={animationOpen}
            onOpenChange={setAnimationOpen}
            hideTrigger
            object={targetObject}
            onChange={replace}
            onPreview={() => {
              setTimelineOpen(true);
              playhead.seek(targetObject.start);
              playhead.play();
            }}
          />
        </>
      ) : null}
      {PERF_WANTED ? <PerfOverlay /> : null}
    </StudioScreen>
  );
}
