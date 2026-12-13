import { useSyncExternalStore } from "react";
import { BEHIND_SUBJECT_ENABLED } from "../model/behind-subject";
import { LayersIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import type { DesignObject } from "../objects/registry";
import { isMatteBusy, subscribeMatteBusy } from "../services/matte-host";
import { DockAction } from "./dock-action";

interface BehindSubjectActionProps {
  object: DesignObject;
  objects: readonly DesignObject[];
  onChange: (patch: { behind: DesignObject["behind"] }) => void;
}

/**
 * One switch that puts the object behind the people of the design's video. With several videos the first one
 * is used; with none the switch is off and says why.
 */
export function BehindSubjectAction({
  object,
  objects,
  onChange,
}: BehindSubjectActionProps) {
  const { t } = useAppTranslate();
  const video = objects.find((candidate) => candidate.kind === "video");
  const on = Boolean(object.behind);
  const working = useSyncExternalStore(subscribeMatteBusy, isMatteBusy);
  if (!BEHIND_SUBJECT_ENABLED) return null;

  return (
    <DockAction
      variant="tinted"
      icon={<LayersIcon aria-hidden />}
      label={t("features.studio.behindSubject.label")}
      aria-label={t("features.studio.behindSubject.aria")}
      aria-pressed={on}
      aria-busy={on && working}
      disabled={!video && !on}
      title={
        video || on ? undefined : t("features.studio.behindSubject.needsVideo")
      }
      onClick={() =>
        onChange({ behind: on || !video ? undefined : { videoId: video.id } })
      }
    />
  );
}
