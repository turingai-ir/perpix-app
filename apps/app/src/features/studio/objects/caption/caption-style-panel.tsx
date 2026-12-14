import { NotebookPenIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { CaptionObject } from "./caption-model";
import { StyleTabs } from "./style-panel/style-tabs";

interface CaptionStylePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  object: CaptionObject;
  canvas?: { width: number; height: number };
  subtitle?: string;
  onEditWords?: () => void;
  /** The video whose people the caption can stand behind; without one the switch is off and says why. */
  videoId?: string;
  onChange: (patch: Partial<CaptionObject>) => void;
}

/**
 * Live caption style sheet: opens as a half-sheet on phones so the video canvas remains visible above, and
 * splits the settings into templates, typography, style, position and effects tabs.
 */
export function CaptionStylePanel({
  open,
  onOpenChange,
  object,
  canvas,
  subtitle,
  onEditWords,
  videoId,
  onChange,
}: CaptionStylePanelProps) {
  const { t } = useAppTranslate();
  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="half"
      keepsCanvas
      size="lg"
      title={t("features.studio.caption.styleTitle")}
      description={subtitle}
      closeLabel={t("features.studio.close")}
      footer={
        <div className="flex w-full items-center justify-end gap-2">
          {onEditWords ? (
            <Button variant="outline" onClick={onEditWords}>
              <NotebookPenIcon aria-hidden />
              {t("features.studio.caption.editWordsAction")}
            </Button>
          ) : null}
          <Button variant="brand" onClick={() => onOpenChange(false)}>
            {t("features.studio.caption.done")}
          </Button>
        </div>
      }
    >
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
