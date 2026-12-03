import {
  ArrowArcLeftIcon,
  ArrowArcRightIcon,
  FilmStripIcon,
} from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";

import { Button } from "@perpix/ui/components/button";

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
import {
  ALL_DEFINITIONS,
  definitionOf,
  type DesignObject,
} from "../objects/registry";
import { AnimationPanel } from "./animation-panel";
import { DesignCanvas } from "./design-canvas";
import { ExportButton } from "./export-button";
import { DesignDock, type DockCategory } from "./design-dock";
import { SaveStatus } from "./save-status";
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
  const Properties = selected ? definitionOf(selected).Properties : undefined;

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
        <>
          <SaveStatus status={status} onRetry={retry} />
          {/* Arrows point the way of time, which in RTL runs the other way: they are mirrored there. */}
          <Button
            size="icon-sm"
            variant="subtle"
            shape="pill"
            aria-label={t("features.studioV2.editor.undo")}
            disabled={!canUndo}
            onClick={undo}
          >
            <ArrowArcLeftIcon aria-hidden className="rtl:-scale-x-100" />
          </Button>
          <Button
            size="icon-sm"
            variant="subtle"
            shape="pill"
            aria-label={t("features.studioV2.editor.redo")}
            disabled={!canRedo}
            onClick={redo}
          >
            <ArrowArcRightIcon aria-hidden className="rtl:-scale-x-100" />
          </Button>
          <ExportButton
            percent={videoExport.percent}
            onStart={() =>
              void videoExport.start({
                title: design.title,
                width: design.width,
                height: design.height,
                document,
              })
            }
            onCancel={videoExport.cancel}
          />
          <Button
            size="icon-sm"
            variant={timelineOpen ? "tinted" : "subtle"}
            shape="pill"
            aria-pressed={timelineOpen}
            aria-label={t("features.studioV2.timeline.toggle")}
            onClick={toggleTimeline}
          >
            <FilmStripIcon aria-hidden />
          </Button>
          {back}
        </>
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
                    <>
                      {Properties ? (
                        <Properties
                          object={selected}
                          onChange={(patch) =>
                            replace({ ...selected, ...patch })
                          }
                        />
                      ) : null}
                      <AnimationPanel
                        object={selected}
                        onChange={replace}
                        onPreview={() => {
                          setTimelineOpen(true);
                          playhead.seek(selected.start);
                          playhead.play();
                        }}
                      />
                    </>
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
