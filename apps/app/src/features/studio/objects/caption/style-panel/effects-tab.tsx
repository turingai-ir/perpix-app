import { useAppTranslate } from "@/shared/hooks";
import { BEHIND_SUBJECT_ENABLED } from "../../../model/behind-subject";
import type { CaptionObject } from "../caption-model";
import { SmartHighlightSection } from "../highlight/smart-highlight-section";
import { SwitchRow } from "./switch-row";

interface EffectsTabProps {
  object: CaptionObject;
  /** The video whose people the caption can stand behind; without one the switch is off and says why. */
  videoId?: string;
  onChange: (patch: Partial<CaptionObject>) => void;
}

/** What happens to the words beyond how they look: smart highlight and standing behind the subject. */
export function EffectsTab({ object, videoId, onChange }: EffectsTabProps) {
  const { t } = useAppTranslate();
  return (
    <div className="flex flex-col gap-block">
      <SmartHighlightSection object={object} onChange={onChange} />
      {BEHIND_SUBJECT_ENABLED ? (
        <div className="rounded-card glass-flat">
          <SwitchRow
            label={t("features.studio.behindSubject.label")}
            hint={
              videoId || object.behind
                ? t("features.studio.behindSubject.hint")
                : t("features.studio.behindSubject.needsVideo")
            }
            checked={Boolean(object.behind)}
            disabled={!videoId && !object.behind}
            onCheckedChange={(on) =>
              onChange({ behind: on && videoId ? { videoId } : undefined })
            }
          />
        </div>
      ) : null}
    </div>
  );
}
