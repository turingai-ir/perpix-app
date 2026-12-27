import {
  ClapperboardIcon,
  FilmIcon,
  ImageIcon,
  MoveUpRightIcon,
  ScissorsIcon,
  TypeIcon,
} from "@animateicons/react/lucide";
import { useWatch } from "react-hook-form";

import { ChoiceTile, ChoiceTileGroup } from "@perpix/ui/components/choice-tile";
import type { DynamicConfigForm } from "@/features/dynamic-config";
import { useAppTranslate } from "@/shared/hooks";
import { StudioPicker } from "./option-picker";

const GROUPS = ["create", "edit", "motion"] as const;
type ModeGroup = (typeof GROUPS)[number];

const MODE_ICONS: Record<string, typeof FilmIcon> = {
  text_to_video: TypeIcon,
  image_to_video: ImageIcon,
  reference_to_video: ImageIcon,
  video_edit: ScissorsIcon,
  video_extend: ClapperboardIcon,
  motion_control: MoveUpRightIcon,
};

function groupOf(mode: string): ModeGroup {
  if (mode === "motion_control") return "motion";
  if (["video_edit", "video_extend", "video_to_video"].includes(mode))
    return "edit";
  return "create";
}

/** What to start from: words, a picture, references or a video. */
export function ModePicker({
  dynamicForm,
  disabled,
}: {
  dynamicForm: DynamicConfigForm;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const selected = useWatch({ control: dynamicForm.control, name: "mode" });
  const meta = dynamicForm.getFieldMeta("mode");
  const options = (meta?.options ?? []).filter(
    (option): option is string => typeof option === "string",
  );
  if (options.length < 2) return null;

  const value = options.find((option) => option === selected) ?? options[0];
  const nameOf = (option: string) =>
    t(`common.dynamicConfig.optionLabels.mode.${option}`, {
      defaultValue: meta?.optionLabels?.[option] ?? option,
    });
  const label = t("pages.generation.video.studio.creationMode");
  const groups = GROUPS.map((group) => ({
    group,
    modes: options.filter((option) => groupOf(option) === group),
  })).filter(({ modes }) => modes.length > 0);
  const ValueIcon = MODE_ICONS[value] ?? FilmIcon;

  return (
    <StudioPicker
      label={label}
      value={nameOf(value)}
      valueText={nameOf(value)}
      icon={<ValueIcon aria-hidden="true" className="size-4" />}
      prominent
      disabled={disabled}
      testId="studio-mode-control"
    >
      {(close) => (
        <ChoiceTileGroup
          aria-label={label}
          value={value}
          onValueChange={(mode) =>
            dynamicForm.setValue("mode", mode, {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            })
          }
        >
          {groups.map(({ group, modes }) => (
            <div key={group} className="contents">
              {groups.length > 1 ? (
                <p className="col-span-full pt-1 text-footnote font-medium text-muted-foreground">
                  {t(`pages.generation.video.studio.modeGroups.${group}`)}
                </p>
              ) : null}
              {modes.map((mode) => {
                const Icon = MODE_ICONS[mode] ?? FilmIcon;
                return (
                  <ChoiceTile
                    key={mode}
                    value={mode}
                    media={<Icon />}
                    label={nameOf(mode)}
                    onClick={close}
                  />
                );
              })}
            </div>
          ))}
        </ChoiceTileGroup>
      )}
    </StudioPicker>
  );
}
