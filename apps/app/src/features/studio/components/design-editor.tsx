import { isLinked } from "../model/caption-link";
import { useState, type ReactNode } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { useDeleteKey } from "../hooks/use-delete-key";
import { useHistoryKeys } from "../hooks/use-history-keys";
import { useVideoExport } from "../hooks/use-video-export";
import {
  rememberExportQuality,
  storedExportQuality,
} from "../services/export-quality-pref";
import { useDesignDocument } from "../hooks/use-design-document";
import type { DesignDocument } from "../model/document";
import { usePlayhead } from "../hooks/use-playhead";
import { timelinePanelHeight } from "../model/timeline-layout";
import { isVisibleAt, timingAt, type Timing } from "../model/timeline";
import type { Design } from "../model/design";
import { withTiming, type DesignObject } from "../objects/registry";
import { useDockCategories } from "../hooks/use-dock-categories";
import { AddObjectPanels } from "./add-object-panels";
import { DesignCanvas } from "./design-canvas";
import { DesignDock } from "./design-dock";
import { EditorActions } from "./editor-actions";
import { ExportPanel } from "./export-panel";
import { ExportResultPanel } from "./export-result-panel";
import { useExportCapabilities } from "../hooks/use-export-capabilities";
import { isExportFps, type ExportFps } from "../model/export-capability";
import { ClipTools } from "./clip-tools";
import { selectionDock } from "./selection-dock";
import { TimelinePanel } from "./timeline-panel";
import { useClipActions } from "../hooks/use-clip-actions";
import { StudioScreen } from "./studio-screen";

interface DesignEditorProps {
  design: Design;
  /** The link back to the list, which sits beside the save status. */
  back: ReactNode;
  /** An unsaved document from an earlier visit, to continue from instead of the saved one. */
  restored?: DesignDocument;
  /** Object to pre-select on first open (e.g. a video a new design started with). */
  initialSelectedId?: string;
}

const TIMELINE_KEY = "studio-v2:timeline";

/**
 * Whether the timeline starts open. What the user last chose is kept on this device; before any choice it is open.
 */
const timelineWanted = () => {
  try {
    const chosen = localStorage.getItem(TIMELINE_KEY);
    if (chosen) return chosen === "open";
  } catch {
    // Storage is not available: the default applies.
  }
  return true;
};

const rememberTimeline = (open: boolean) => {
  try {
    localStorage.setItem(TIMELINE_KEY, open ? "open" : "closed");
  } catch {
    // Storage is not available: the choice lasts until the page is left.
  }
};

/**
 * The editor of one design: the canvas, the toolbar and the save status, put together. It knows objects only
 * through their definitions, so it does not change when a new kind of object is added.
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
  const [timelineOpen, setTimelineOpen] = useState(timelineWanted);
  const [addTiming, setAddTiming] = useState<Timing>(() =>
    timingAt(0, document.duration),
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    () => initialSelectedId ?? null,
  );
  const [movingId, setMovingId] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  // A caption that follows a video is part of it and has no row of its own.
  const clips = document.objects.filter((object) => !isLinked(object));
  const selected = document.objects.find((object) => object.id === selectedId);

  const create = (object: DesignObject) => {
    editing.add(object);
    // A caption is part of its video, which stays the one selected.
    setSelectedId((isLinked(object) && object.videoId) || object.id);
  };
  const swap = (oldId: string, next: DesignObject) => {
    editing.swap(oldId, next);
    setSelectedId((isLinked(next) && next.videoId) || next.id);
  };
  // Picking an object on the timeline brings the playhead into its clip if it is outside it, so it can be seen.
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
  // A nudge that moves the clip off the playhead would make the object vanish from the canvas: follow it.
  const nudgeSelected = (timing: Timing) => {
    if (!selected) return;
    const next = withTiming(selected, timing);
    // A held nudge is one step to undo.
    replace(next, `nudge:${selected.id}`);
    if (!isVisibleAt(next, playhead.time, document.duration)) {
      playhead.seek(timing.start);
    }
  };
  const removeSelected = () => {
    if (!selected) return;
    editing.remove(selected.id);
    setSelectedId(null);
  };
  useDeleteKey(removeSelected);
  const clipActions = useClipActions({
    selected,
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

  // New objects appear from where the playhead is.
  const categories = useDockCategories(
    (kind) => {
      setAddTiming(timingAt(playhead.time, document.duration));
      setAdding(kind);
    },
    () => setAdding("background"),
  );

  return (
    <StudioScreen
      title={design.title}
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
          onCancelExport={videoExport.cancel}
          timelineOpen={timelineOpen}
          onToggleTimeline={toggleTimeline}
          back={back}
        />
      }
      footer={
        <DesignDock
          categories={categories}
          selection={selectionDock({
            designId: design.uuid,
            canvas: design,
            objects: document.objects,
            clipTools: timelineOpen ? (
              <ClipTools actions={clipActions} playhead={playhead} />
            ) : undefined,
            onAdd: create,
            onSwap: swap,
            selected,
            moving: selected?.id === movingId,
            onToggleMove: () =>
              setMovingId((id) =>
                id === selected?.id ? null : (selected?.id ?? null),
              ),
            total: document.duration,
            timelineOpen,
            onChange: replace,
            onNudge: nudgeSelected,
            onDelete: removeSelected,
            onDeselect: () => setSelectedId(null),
            onPreview: () => {
              if (!selected) return;
              setTimelineOpen(true);
              playhead.seek(selected.start);
              playhead.play();
            },
          })}
        />
      }
      fill
      panel={
        timelineOpen ? (
          <TimelinePanel
            designId={design.uuid}
            objects={clips}
            duration={document.duration}
            selectedId={selectedId}
            playhead={playhead}
            onSelect={selectFromTimeline}
            onChange={replace}
            onDurationChange={editing.changeDuration}
            onClose={toggleTimeline}
            actions={clipActions}
            onDelete={removeSelected}
          />
        ) : undefined
      }
      panelHeight={timelinePanelHeight(clips.length)}
    >
      <DesignCanvas
        designId={design.uuid}
        width={design.width}
        height={design.height}
        objects={document.objects}
        selected={selected}
        movingId={movingId}
        onSelect={setSelectedId}
        onObjectChange={replace}
        label={t("features.studio.editor.canvas")}
        background={document.background}
        playhead={timelineOpen ? playhead : null}
        clock={playhead}
        duration={document.duration}
      />
      <ExportPanel
        open={exportOpen}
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
        onCancel={videoExport.cancel}
      />
      <ExportResultPanel
        video={videoExport.result}
        onClose={videoExport.dismissResult}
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
    </StudioScreen>
  );
}
