import { useState, type ReactNode } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { useDeleteKey } from "../hooks/use-delete-key";
import { useHistoryKeys } from "../hooks/use-history-keys";
import { useVideoExport } from "../hooks/use-video-export";
import { TOOL_CATEGORIES } from "../model/tool-categories";
import { useDesignDocument } from "../hooks/use-design-document";
import type { DesignDocument } from "../model/document";
import { usePlayhead } from "../hooks/use-playhead";
import { timelinePanelHeight } from "../model/timeline-layout";
import { isVisibleAt, timingAt, type Timing } from "../model/timeline";
import type { Design } from "../model/design";
import { ALL_DEFINITIONS, type DesignObject } from "../objects/registry";
import { DesignCanvas } from "./design-canvas";
import { DesignDock, type DockCategory } from "./design-dock";
import { EditorActions } from "./editor-actions";
import { SelectedObjectProperties } from "./selected-object-properties";
import { TimingNudge } from "./timing-nudge";
import { TimelinePanel } from "./timeline-panel";
import { StudioV2Screen } from "./studio-v2-screen";

interface DesignEditorProps {
  design: Design;
  /** The link back to the list, which sits beside the save status. */
  back: ReactNode;
  /** An unsaved document from an earlier visit, to continue from instead of the saved one. */
  restored?: DesignDocument;
}

/**
 * The editor of one design: the canvas, the toolbar and the save status, put together. It knows objects only
 * through their definitions, so it does not change when a new kind of object is added.
 */
export function DesignEditor({ design, back, restored }: DesignEditorProps) {
  const { t } = useAppTranslate();
  const {
    document,
    status,
    retry,
    add,
    replace,
    remove,
    changeDuration,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useDesignDocument(design, restored);
  useHistoryKeys({ undo, redo });
  const videoExport = useVideoExport();
  const playhead = usePlayhead(document.duration);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [addTiming, setAddTiming] = useState<Timing>(() =>
    timingAt(0, document.duration),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const selected = document.objects.find((object) => object.id === selectedId);

  const create = (object: DesignObject) => {
    add(object);
    setSelectedId(object.id);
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
    setTimelineOpen((open) => !open);
  };
  // A nudge that moves the clip off the playhead would make the object vanish from the canvas: follow it.
  const nudgeSelected = (timing: Timing) => {
    if (!selected) return;
    const next = { ...selected, ...timing };
    // A held nudge is one step to undo.
    replace(next, `nudge:${selected.id}`);
    if (!isVisibleAt(next, playhead.time, document.duration)) {
      playhead.seek(timing.start);
    }
  };
  const removeSelected = () => {
    if (!selected) return;
    remove(selected.id);
    setSelectedId(null);
  };
  useDeleteKey(removeSelected);

  const categories: DockCategory[] = TOOL_CATEGORIES.map((category) => ({
    ...category,
    tools: ALL_DEFINITIONS.filter(
      ({ add: tool }) => tool.category === category.id,
    ).map(({ kind, add: tool }) => ({
      kind,
      labelKey: tool.labelKey,
      Icon: tool.Icon,
      onSelect: () => {
        // New objects appear from where the playhead is.
        setAddTiming(timingAt(playhead.time, document.duration));
        setAdding(kind);
      },
    })),
  }));

  return (
    <StudioV2Screen
      title={design.title}
      action={
        <EditorActions
          status={status}
          onRetry={retry}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
          exportPercent={videoExport.percent}
          onExport={() =>
            void videoExport.start({
              title: design.title,
              width: design.width,
              height: design.height,
              document,
            })
          }
          onCancelExport={videoExport.cancel}
          timelineOpen={timelineOpen}
          onToggleTimeline={toggleTimeline}
          back={back}
        />
      }
      footer={
        <DesignDock
          categories={categories}
          selection={
            selected
              ? {
                  onDelete: removeSelected,
                  extra: timelineOpen ? (
                    <TimingNudge
                      timing={{
                        start: selected.start,
                        duration: selected.duration,
                      }}
                      total={document.duration}
                      onChange={nudgeSelected}
                    />
                  ) : undefined,
                  properties: (
                    <SelectedObjectProperties
                      object={selected}
                      onChange={replace}
                      onPreview={() => {
                        setTimelineOpen(true);
                        playhead.seek(selected.start);
                        playhead.play();
                      }}
                    />
                  ),
                }
              : null
          }
        />
      }
      fill
      panel={
        timelineOpen ? (
          <TimelinePanel
            objects={document.objects}
            duration={document.duration}
            selectedId={selectedId}
            playhead={playhead}
            onSelect={selectFromTimeline}
            onChange={replace}
            onDurationChange={changeDuration}
            onClose={toggleTimeline}
          />
        ) : undefined
      }
      panelHeight={timelinePanelHeight(document.objects.length)}
    >
      <DesignCanvas
        width={design.width}
        height={design.height}
        objects={document.objects}
        selected={selected}
        onSelect={setSelectedId}
        onObjectChange={replace}
        label={t("features.studioV2.editor.canvas")}
        playhead={timelineOpen ? playhead : null}
        duration={document.duration}
      />
      {ALL_DEFINITIONS.map(({ kind, add: { Panel } }) => (
        <Panel
          key={kind}
          open={adding === kind}
          onOpenChange={(open) => setAdding(open ? kind : null)}
          canvas={design}
          timing={addTiming}
          onCreate={create}
        />
      ))}
    </StudioV2Screen>
  );
}
