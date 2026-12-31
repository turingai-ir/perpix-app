import { useAppTranslate } from "@/shared/hooks";
import type { ReadyPlan } from "../../model/brand-apply";
import type { DesignDocument } from "../../model/document";
import type { CanvasSize } from "../../objects/base";
import { PaintPreview } from "./paint-preview";
import { useReadyPreview } from "./use-ready-preview";

interface ReadyPreviewProps {
  document: DesignDocument;
  plan: ReadyPlan;
  canvas: CanvasSize;
  /** The moment the editor shows, in seconds. */
  at: number;
}

/** The user's own video with what will be put on it. */
export function ReadyPreview({
  document,
  plan,
  canvas,
  at,
}: ReadyPreviewProps) {
  const { t } = useAppTranslate();
  const { preview, time } = useReadyPreview(document, plan, at);

  return (
    <div className="flex items-center justify-center rounded-card border border-border/60 bg-night/30 p-2">
      <PaintPreview
        document={preview}
        size={canvas}
        time={time}
        label={t("features.studio.brand.preview")}
        className="mx-auto h-[min(32dvh,18rem)] w-auto max-w-full rounded-control"
      />
    </div>
  );
}
