import { VideoIcon } from "@animateicons/react/lucide";

import { ChoiceTile, ChoiceTileGroup } from "@perpix/ui/components/choice-tile";
import { useAppTranslate } from "@/shared/hooks";
import {
  CAMERA_MOVES,
  getCameraMoveText,
  type CameraMoveId,
} from "../model/camera-moves";
import { StudioPicker } from "./option-picker";

const NONE = "none";

/** One camera movement for the shot. Its English line goes along with the prompt, and the user sees it here. */
export function CameraPicker({
  value,
  onChange,
  disabled,
}: {
  value?: CameraMoveId;
  onChange: (move: CameraMoveId | undefined) => void;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const label = t("pages.generation.studio.camera.label");
  const nameOf = (id: string) =>
    t(`pages.generation.studio.camera.moves.${id}`);
  const text = value ? nameOf(value) : label;

  return (
    <StudioPicker
      label={label}
      value={text}
      valueText={nameOf(value ?? NONE)}
      icon={<VideoIcon aria-hidden="true" className="size-4" />}
      description={t("pages.generation.studio.camera.description")}
      disabled={disabled}
      testId="studio-camera-control"
    >
      {(close) => (
        <div className="flex flex-col gap-group">
          <ChoiceTileGroup
            aria-label={label}
            columns={3}
            value={value ?? NONE}
            onValueChange={(next) =>
              onChange(CAMERA_MOVES.find(({ id }) => id === next)?.id)
            }
          >
            {[NONE, ...CAMERA_MOVES.map(({ id }) => id)].map((id) => (
              <ChoiceTile
                key={id}
                value={id}
                label={nameOf(id)}
                onClick={close}
              />
            ))}
          </ChoiceTileGroup>
          {value ? (
            <p dir="ltr" className="text-caption text-muted-foreground">
              {getCameraMoveText(value)}
            </p>
          ) : null}
        </div>
      )}
    </StudioPicker>
  );
}
