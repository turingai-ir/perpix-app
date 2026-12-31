import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";

import { toast } from "@perpix/ui/components/toast";
import { TooltipProvider } from "@perpix/ui/components/tooltip";
import { SubscriptionNudge, usePricingFeature } from "@/features/pricing";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { trackEvent } from "@/shared/lib/analytics";
import { useSettingsSync } from "../hooks/use-settings-sync";
import { useDesignDocument } from "../hooks/use-design-document";
import { useEditorActions } from "../hooks/use-editor-actions";
import { useHistoryKeys } from "../hooks/use-history-keys";
import { usePlayhead, usePlaying } from "../hooks/use-playhead";
import { useStudioPanels } from "../hooks/use-studio-panels";
import { useDocumentFonts } from "../hooks/use-document-fonts";
import { useExportFlow } from "../hooks/use-export-flow";
import { lanesOf } from "../model/lanes";
import type { Design } from "../model/design";
import type { DesignDocument } from "../model/document";
import { speedFits, withSpeed } from "../model/pauses";
import { isVisibleAt, timingAt, type Timing } from "../model/timeline";
import { timelinePanelHeight } from "../model/timeline-layout";
import { AutoCaptionPanel } from "../objects/caption/auto-caption-button";
import {
  canRestore,
  editedWords,
  restoredWords,
} from "../objects/caption/caption-edits";
import { CaptionEditPanel } from "../objects/caption/caption-edit-panel";
import type { CaptionObject } from "../objects/caption/caption-model";
import {
  takeRequest,
  waitingRequest,
} from "../objects/caption/caption-request";
import { CaptionStylePanel } from "../objects/caption/caption-style-panel";
import { useStylePreview } from "../objects/caption/use-style-preview";
import { useCaptionNudge } from "../objects/caption/quota/use-caption-nudge";
import type { IconObject } from "../objects/icon/icon-model";
import { CardEditPanel } from "../objects/card/card-edit-panel";
import type { CardObject } from "../objects/card/card-model";
import { TextAppearancePanel } from "../objects/text/text-appearance-panel";
import type { TextObject } from "../objects/text/text-model";
import { AddObjectPanels } from "./add-object-panels";
import { AddToolsPanel } from "./add-tools-panel";
import { AnimationPanel } from "./animation-panel";
import { CollapsedTransport } from "./collapsed-transport";
import { ColorSwatchesPanel } from "./color-swatches";
import { DesignCanvas } from "./design-canvas";
import { DesignDock } from "./design-dock";
import { EditorActions } from "./editor-actions";
import { EditToolsPanel } from "./edit-tools-panel";
import { ExportPanel } from "./export-panel";
import { ExportResultPanel } from "./export-result-panel";
import { PerfOverlay } from "./perf-overlay";
import { PERF_WANTED } from "../services/playback-stats";
import { HALF_SHEET_HEIGHT } from "./responsive-panel";
import {
  StudioEditorContext,
  type StudioEditorContextValue,
} from "./studio-editor-context";
import { StudioScreen } from "./studio-screen";
import { TimelinePanel } from "./timeline-panel";
import { TimingPanel } from "./timing-panel";
import { LazyModalFallback } from "@/shared/components/lazy-modal-fallback";

const ReadyPanel = lazy(() =>
  import("./brand/ready-panel").then((module) => ({
    default: module.ReadyPanel,
  })),
);

interface DesignEditorProps {
  design: Design;
  /** The link back to the list, sitting at the leading edge of the top bar. */
  back: ReactNode;
  /** An unsaved document from an earlier visit, to continue from instead of the saved one. */
  restored?: DesignDocument;
}

/** How much of a phone's screen the panel takes while it only shows that captions are being made. */
const PROGRESS_SHEET_HEIGHT = "calc(env(safe-area-inset-bottom) + 14rem)";

const hasSpokenVideo = (document: DesignDocument) =>
  document.objects.some((object) => object.kind === "video" && object.hasAudio);

/**
 * The unified native-feeling captioning editor: canvas, guided auto-caption -> style -> word-edit
 * panels, context-aware bottom dock, collapsible scrubber/timeline, and simplified export.
 */
export function DesignEditor({ design, back, restored }: DesignEditorProps) {
  const { t } = useAppTranslate();
  useSettingsSync();
  const { md } = useViewportBreakpoint();
  const editing = useDesignDocument(design, restored);
  const { document, replace, undo, redo } = editing;
  useHistoryKeys({ undo, redo });
  const exporting = useExportFlow(design, document);
  const { openPricingFeature } = usePricingFeature();
  useDocumentFonts(document.objects);
  const { videoExport } = exporting;
  const playhead = usePlayhead(document.duration);
  const playing = usePlaying(playhead);
  // Asked for in the "new video" panel: the work starts as soon as the editor is open.
  const [captionRequest, setCaptionRequest] = useState(() =>
    waitingRequest(design.uuid),
  );
  const [quickCaptionOpen, setQuickCaptionOpen] = useState(
    () => captionRequest !== undefined && hasSpokenVideo(document),
  );
  const [captioning, setCaptioning] = useState(captionRequest !== undefined);
  useEffect(() => {
    if (takeRequest(design.uuid) && !hasSpokenVideo(document)) {
      toast.info(t("features.studio.localVideo.noAudio"));
    }
  }, [design.uuid, document, t]);
  const {
    panels,
    setEditingTextId,
    setEditingCaptionPage,
    setAdding,
    openStyleCaption,
    openEditCaption,
    editWordsFromStyle,
    openStyleText,
    openColorIcon,
    startCaptionPageEdit,
    setAddOpen,
    setEditOpen,
    setTimingOpen,
    setAnimationOpen,
    clearInline,
  } = useStudioPanels();
  const {
    stylingCaptionId,
    styleAfterCreated,
    editingCaptionId,
    editingCaptionPage,
    stylingTextId,
    coloringIconId,
    editingTextId,
    addOpen,
    editOpen,
    timingOpen,
    animationOpen,
    adding,
    brandUsed,
  } = panels;
  const captionNudge = useCaptionNudge(styleAfterCreated);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [addTiming, setAddTiming] = useState<Timing>(() =>
    timingAt(0, document.duration),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const movingId: string | null = null;

  const {
    uncaptionedVideos,
    uncaptionedVideo,
    clips,
    targetObject,
    create,
    swap,
    selectFromTimeline,
    toggleTimeline,
    nudgeTarget,
    removeTarget,
    skipParts,
    clipActions,
    openAddPanel,
    commitText,
    cancelEditText,
    commitCaptionPage,
    handleEditText,
  } = useEditorActions({
    design,
    editing,
    playhead,
    selectedId,
    setSelectedId,
    editingTextId,
    setEditingTextId,
    setEditingCaptionPage,
    setAddTiming,
    setAdding,
    timelineOpen,
    setTimelineOpen,
  });

  const stylingCaption = document.objects.find(
    (object): object is CaptionObject =>
      object.kind === "caption" && object.id === stylingCaptionId,
  );
  const editingCaption = document.objects.find(
    (object): object is CaptionObject =>
      object.kind === "caption" && object.id === editingCaptionId,
  );
  const stylingText = document.objects.find(
    (object): object is TextObject =>
      object.kind === "text" && object.id === stylingTextId,
  );
  // A card's look and words open the same way a text's do.
  const editingCard = document.objects.find(
    (object): object is CardObject =>
      object.kind === "card" && object.id === stylingTextId,
  );
  const coloringIcon = document.objects.find(
    (object): object is IconObject =>
      object.kind === "icon" && object.id === coloringIconId,
  );

  useStylePreview(playhead, stylingCaption, !md);
  let sheetHeight: string | undefined;
  // What is being styled stays in view above the sheet.
  if (stylingCaption || stylingText) sheetHeight = HALF_SHEET_HEIGHT;
  else if (quickCaptionOpen && captioning) sheetHeight = PROGRESS_SHEET_HEIGHT;
  const hasVideo = document.objects.some((object) => object.kind === "video");

  const deselect = () => {
    if (
      selectedId === null &&
      editingTextId === null &&
      editingCaptionPage === null
    ) {
      return;
    }
    // Blur inline editors first so their onBlur handlers commit drafts before unmount.
    if (
      (editingTextId !== null || editingCaptionPage !== null) &&
      globalThis.document.activeElement instanceof HTMLElement
    ) {
      globalThis.document.activeElement.blur();
    }
    if (editingTextId !== null || editingCaptionPage !== null) clearInline();
    setSelectedId(null);
  };

  const editorContext: StudioEditorContextValue = {
    state: {
      objects: document.objects,
      background: document.background,
      duration: document.duration,
      selectedId,
      movingId,
      editingTextId,
      editingCaptionPage,
    },
    actions: {
      select: (id) => {
        if (id === null) {
          deselect();
          return;
        }
        if (id !== editingTextId) setEditingTextId(null);
        setEditingCaptionPage(null);
        setSelectedId(id);
      },
      replace,
      swap,
      skipParts,
      undo,
      addVideo: () => openAddPanel("video"),
      autoCaption: (video) => {
        // Named by selecting it only when there is another it could be; the frame would cover the picture.
        if (uncaptionedVideos.length > 1) setSelectedId(video.id);
        if (!isVisibleAt(video, playhead.time, document.duration)) {
          playhead.seek(video.start);
        }
        setQuickCaptionOpen(true);
      },
      styleCaption: (caption) => openStyleCaption(caption.id),
      editCaption: (caption) => {
        playhead.pause();
        openEditCaption(caption.id);
      },
      styleText: (text) => openStyleText(text.id),
      colorIcon: (icon) => openColorIcon(icon.id),
      deleteObject: (object) => {
        setEditingCaptionPage(null);
        removeTarget(object);
      },
      editText: handleEditText,
      commitText,
      cancelEditText,
      editCaptionPage: (hit) => {
        playhead.pause();
        startCaptionPageEdit(hit);
      },
      commitCaptionPage,
      cancelEditCaptionPage: () => setEditingCaptionPage(null),
      openAdd: () => setAddOpen(true),
      openAddKind: openAddPanel,
      openEdit: () => setEditOpen(true),
      splitActive: clipActions.split,
    },
    meta: {
      designId: design.uuid,
      canvas: { width: design.width, height: design.height },
      playhead,
    },
  };

  return (
    <TooltipProvider delay={250}>
      <StudioEditorContext value={editorContext}>
      <StudioScreen
        title={design.title}
        titleHiddenOnPhone
        leading={back}
        canvasBusy={playing}
        sheetHeight={sheetHeight}
        onBackdropPointerDown={deselect}
        action={
          <EditorActions
            isEmpty={document.objects.length === 0}
            status={editing.status}
            onRetry={editing.retry}
            canUndo={editing.canUndo}
            canRedo={editing.canRedo}
            onUndo={undo}
            onRedo={redo}
            exportProgress={videoExport.progress}
            onExport={() => {
              // The design would go on playing, with its sound, under the export and the finished video.
              playhead.pause();
              exporting.begin();
            }}
            onCancelExport={exporting.cancel}
          />
        }
        footer={<DesignDock embedded={timelineOpen} />}
        fill
        unifiedPanel={timelineOpen}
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
              embedded
              actions={clipActions}
            />
          ) : document.objects.length > 0 ? (
            <CollapsedTransport
              playhead={playhead}
              duration={document.duration}
              timelineOpen={false}
              onToggleTimeline={toggleTimeline}
            />
          ) : undefined
        }
        panelHeight={
          timelineOpen
            ? timelinePanelHeight(lanesOf(clips).length)
            : document.objects.length > 0
              ? 48
              : 0
        }
      >
        <DesignCanvas
          // On a phone a frame around the video would cover the caption whose style is being picked.
          hideSelection={Boolean((stylingCaption || stylingText) && !md)}
          followPlayhead={hasVideo || timelineOpen || playing}
          label={t("features.studio.editor.canvas")}
          showSafeZone={Boolean(
            stylingCaption &&
            stylingCaption.template.layout.safeZone === "reels",
          )}
          emptyAction={{
            title: t("features.studio.editor.emptyStartTitle"),
            actionLabel: t("features.studio.editor.emptyStartAction"),
            onStart: () => openAddPanel("video"),
          }}
        />
        <ExportPanel
          open={exporting.open && videoExport.result === null}
          onOpenChange={exporting.setOpen}
          width={design.width}
          height={design.height}
          duration={document.duration}
          hasSound={document.objects.some(
            (object) =>
              object.kind === "video" && object.hasAudio && object.volume > 0,
          )}
          progress={videoExport.progress}
          capabilities={exporting.capabilities}
          gate={exporting.gate}
          plan={exporting.plan}
          onUpgrade={() => {
            exporting.setOpen(false);
            openPricingFeature({ kind: "caption" });
          }}
          fps={exporting.fps}
          onFpsChange={exporting.setFps}
          quality={exporting.quality}
          onQualityChange={exporting.changeQuality}
          onStart={exporting.start}
          onChangeSettings={videoExport.cancel}
          onCancel={exporting.cancel}
        />
        <ExportResultPanel
          video={videoExport.result}
          onClose={() => {
            exporting.setOpen(false);
            videoExport.dismissResult();
          }}
        />
        <AddObjectPanels
          adding={adding}
          onAddingChange={setAdding}
          designId={design.uuid}
          canvas={design}
          timing={addTiming}
          total={document.duration}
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
            request={captionRequest}
            onWorkingChange={(working) => {
              setCaptioning(working);
              // Used up: captions deleted and asked for again wait for the button.
              setCaptionRequest(undefined);
            }}
            onCreated={(captionId) => {
              setSelectedId(null);
              openStyleCaption(captionId, true);
            }}
          />
        ) : null}
        {stylingCaption ? (
          <CaptionStylePanel
            open
            onOpenChange={(open) => {
              if (!open) openStyleCaption(null);
            }}
            object={stylingCaption}
            videoId={
              document.objects.find((object) => object.kind === "video")?.id
            }
            canvas={{ width: design.width, height: design.height }}
            subtitle={
              styleAfterCreated
                ? t("features.studio.caption.styleAfterCreated")
                : undefined
            }
            notice={
              styleAfterCreated ? (
                <SubscriptionNudge
                  kind="caption"
                  message={captionNudge}
                  className="pb-3"
                />
              ) : null
            }
            onEditWords={() => editWordsFromStyle(stylingCaption.id)}
            onChange={(patch, key) =>
              replace(
                { ...stylingCaption, ...patch },
                key && `${key}:${stylingCaption.id}`,
              )
            }
          />
        ) : null}
        {editingCaption ? (
          <CaptionEditPanel
            open
            onOpenChange={(open) => {
              if (!open) openEditCaption(null);
            }}
            words={editingCaption.words}
            highlight={editingCaption.highlight}
            caption={editingCaption}
            playhead={playhead}
            onChange={(words) =>
              replace({
                ...editingCaption,
                ...editedWords(editingCaption, words),
              })
            }
            onRestore={
              canRestore(editingCaption)
                ? () =>
                    replace({
                      ...editingCaption,
                      ...restoredWords(editingCaption),
                    })
                : undefined
            }
          />
        ) : null}
        {stylingText ? (
          <TextAppearancePanel
            open
            onOpenChange={(open) => {
              if (!open) openStyleText(null);
            }}
            object={stylingText}
            onChange={(patch, key) =>
              replace(
                { ...stylingText, ...patch },
                key && `${key}:${stylingText.id}`,
              )
            }
          />
        ) : null}
        {brandUsed ? (
          <Suspense fallback={<LazyModalFallback />}>
            <ReadyPanel
              open={adding === "brand"}
              onOpenChange={(open) => setAdding(open ? "brand" : null)}
              canvas={design}
              document={document}
              at={playhead.time}
              onEdit={editing.edit}
            />
          </Suspense>
        ) : null}
        {editingCard ? (
          <CardEditPanel
            card={editingCard}
            onClose={() => openStyleText(null)}
            onChange={replace}
          />
        ) : null}
        {coloringIcon ? (
          <ColorSwatchesPanel
            open
            onOpenChange={(open) => {
              if (!open) openColorIcon(null);
            }}
            value={coloringIcon.color}
            onChange={(color, key) =>
              replace(
                { ...coloringIcon, color },
                key && `${key}:${coloringIcon.id}`,
              )
            }
          />
        ) : null}
        <AddToolsPanel
          open={addOpen}
          onOpenChange={setAddOpen}
          onAddKind={openAddPanel}
        />
        <EditToolsPanel
          open={editOpen}
          onOpenChange={setEditOpen}
          target={targetObject}
          onChangeVolume={(volume) => {
            if (targetObject?.kind === "video") {
              replace(
                { ...targetObject, volume },
                `volume:${targetObject.id}`,
              );
            }
          }}
          onChangeSpeed={(speed) => {
            if (targetObject?.kind === "video" && speedFits(targetObject, speed)) {
              trackEvent(`studio_video_speed:${speed}`);
              skipParts(withSpeed(targetObject, speed));
            }
          }}
          clipActions={clipActions}
          timelineOpen={timelineOpen}
          onToggleTimeline={toggleTimeline}
          onOpenTiming={() => setTimingOpen(true)}
          onOpenAnimation={() => setAnimationOpen(true)}
          onDelete={() => removeTarget(targetObject ?? undefined)}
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
                playhead.seek(targetObject.start);
                playhead.play();
              }}
            />
          </>
        ) : null}
        {PERF_WANTED ? <PerfOverlay /> : null}
      </StudioScreen>
    </StudioEditorContext>
    </TooltipProvider>
  );
}
