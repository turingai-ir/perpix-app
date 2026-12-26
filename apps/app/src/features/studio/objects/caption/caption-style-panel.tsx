import type { ReactNode } from "react";
import { NotebookPenIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { AiNote } from "../../components/ai-note";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { CaptionObject } from "./caption-model";
import { StyleTabs } from "./style-panel/style-tabs";

interface CaptionStylePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  object: CaptionObject;
  canvas?: { width: number; height: number };
  subtitle?: string;
  /** Shown above the settings, such as the pitch for a free plan right after a caption is made. */
  notice?: ReactNode;
  onEditWords?: () => void;
  /** The video whose people the caption can stand behind; without one the switch is off and says why. */
  videoId?: string;
  /** With a `key`, a run of changes from a slider or the colour picker is undone as one step. */
  onChange: (patch: Partial<CaptionObject>, key?: string) => void;
}

/**
 * Live caption style sheet: half the height of a phone and undimmed, so the caption is seen changing above it; splits the settings into
 * templates, typography, style, position and effects tabs.
 */
export function CaptionStylePanel({
  open,
  onOpenChange,
  object,
  canvas,
  subtitle,
  notice,
  onEditWords,
  videoId,
  onChange,
}: CaptionStylePanelProps) {
  const { t } = useAppTranslate();
  const { md } = useViewportBreakpoint();
  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="half"
      keepsCanvas={!md}
      size="lg"
      title={t("features.studio.caption.styleTitle")}
      description={subtitle}
      closeLabel={t("features.studio.close")}
      footer={
        <div className="flex w-full items-center gap-2 *:flex-1">
          {onEditWords ? (
            <Button variant="outline" onClick={onEditWords}>
              <NotebookPenIcon aria-hidden />
              {t("features.studio.caption.editWordsAction")}
            </Button>
          ) : null}
          <Button variant="tinted" onClick={() => onOpenChange(false)}>
            {t("features.studio.caption.done")}
          </Button>
        </div>
      }
    >
      {notice}
      <div className="mb-block">
        <AiNote>{t("features.studio.caption.aiMade")}</AiNote>
      </div>
      {open ? (
        <StyleTabs
          object={object}
          canvas={canvas}
          videoId={videoId}
          onChange={onChange}
        />
      ) : null}
    </ResponsivePanel>
  );
}
