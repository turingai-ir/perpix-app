import {
  ClapperboardIcon,
  FilmIcon,
  ImageIcon,
  MoveUpRightIcon,
  ScissorsIcon,
  TypeIcon,
} from "@animateicons/react/lucide";
import type { FC, KeyboardEvent } from "react";
import { useWatch } from "react-hook-form";

import { useAppTranslate } from "@/shared/hooks";
import type { DynamicConfigForm } from "@/features/dynamic-config";
import { APP_I18_KEYS } from "@/shared/i18n";

interface Props {
  disabled?: boolean;
  dynamicForm: DynamicConfigForm;
}

const GROUPS = ["create", "edit", "motion"] as const;
type ModeGroup = (typeof GROUPS)[number];

function groupForMode(mode: string): ModeGroup {
  if (mode === "motion_control") return "motion";
  if (["video_edit", "video_extend", "video_to_video"].includes(mode))
    return "edit";
  return "create";
}

const GROUP_ICONS = {
  create: ClapperboardIcon,
  edit: ScissorsIcon,
  motion: MoveUpRightIcon,
};
const INPUT_ICONS: Record<string, typeof FilmIcon> = {
  text_to_video: TypeIcon,
  image_to_video: ImageIcon,
  reference_to_video: ImageIcon,
};

export const VideoModeTabs: FC<Props> = ({ disabled, dynamicForm }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const selectedMode = useWatch({
    control: dynamicForm.control,
    name: "mode",
  });
  const modeMeta = dynamicForm.getFieldMeta("mode");
  const options = modeMeta?.options?.filter(
    (option): option is string => typeof option === "string",
  );

  if (!options || options.length < 2) return null;

  const availableGroups = GROUPS.filter((group) =>
    options.some((option) => groupForMode(option) === group),
  );
  const activeGroup =
    typeof selectedMode === "string" && options.includes(selectedMode)
      ? groupForMode(selectedMode)
      : availableGroups[0];
  const groupOptions = options.filter(
    (option) => groupForMode(option) === activeGroup,
  );
  const selectMode = (mode: string) =>
    dynamicForm.setValue("mode", mode, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  const selectGroup = (group: ModeGroup) => {
    const first = options.find((option) => groupForMode(option) === group);
    if (first) selectMode(first);
  };
  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const keyOffset = {
      ArrowDown: 1,
      ArrowLeft: 1,
      ArrowRight: -1,
      ArrowUp: -1,
    }[event.key];
    let nextIndex = keyOffset === undefined ? index : index + keyOffset;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = groupOptions.length - 1;
    if (nextIndex === index && keyOffset === undefined) return;

    event.preventDefault();
    nextIndex = (nextIndex + groupOptions.length) % groupOptions.length;
    const nextOption = groupOptions[nextIndex];
    if (!nextOption) return;
    selectMode(nextOption);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
      [nextIndex]?.focus();
  };

  return (
    <section className="col-span-full grid gap-3">
      {availableGroups.length > 1 && (
        <span className="text-xs font-semibold text-muted-foreground">
          {t("pages.generation.video.studio.creationMode")}
        </span>
      )}
      {availableGroups.length > 1 && (
        <div
          aria-label={t("pages.generation.video.studio.creationMode")}
          className="grid gap-1 rounded-xl border border-border bg-background p-1"
          style={{
            gridTemplateColumns: `repeat(${availableGroups.length}, minmax(0, 1fr))`,
          }}
          role="group"
        >
          {availableGroups.map((group) => {
            const Icon = GROUP_ICONS[group];
            return (
              <button
                aria-pressed={activeGroup === group}
                className="hover-capable:hover:not-aria-pressed:not-disabled:bg-accent/50 flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg border-0 bg-transparent p-2 text-xs leading-normal font-semibold text-muted-foreground transition-[color,background-color,box-shadow,transform] duration-150 ease-out-quint not-disabled:active:scale-[0.97] disabled:cursor-wait disabled:opacity-50 aria-pressed:bg-accent aria-pressed:text-accent-foreground aria-pressed:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_55%,transparent)] motion-reduce:transition-none [&_svg]:size-4 [&_svg]:flex-none"
                disabled={disabled}
                key={group}
                onClick={() => selectGroup(group)}
                type="button"
              >
                <Icon aria-hidden="true" size={17} />
                {t(`pages.generation.video.studio.modeGroups.${group}`)}
              </button>
            );
          })}
        </div>
      )}
      {groupOptions.length > 1 && (
        <div className="grid min-h-0 gap-2 text-muted-foreground">
          <span className="text-xs">
            {t("pages.generation.video.studio.inputMethod")}
          </span>
          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${Math.min(groupOptions.length, 3)}, minmax(0, 1fr))`,
            }}
            role="radiogroup"
            aria-label={t("pages.generation.video.studio.inputMethod")}
          >
            {groupOptions.map((option, index) => {
              const Icon = INPUT_ICONS[option] ?? FilmIcon;
              return (
                <button
                  aria-checked={selectedMode === option}
                  className="hover-capable:hover:not-aria-checked:not-disabled:bg-accent/50 flex min-h-18 min-w-0 flex-col items-center justify-center gap-1.5 rounded-md border border-border bg-muted/50 px-1 py-2.5 text-xs leading-normal font-semibold text-muted-foreground transition-[color,background-color,border-color] duration-150 disabled:cursor-wait disabled:opacity-50 aria-checked:border-primary/70 aria-checked:bg-accent aria-checked:text-accent-foreground motion-reduce:transition-none [&_svg]:text-muted-foreground aria-checked:[&_svg]:text-primary"
                  disabled={disabled}
                  key={option}
                  onClick={() => selectMode(option)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  role="radio"
                  tabIndex={
                    selectedMode === option ||
                    (selectedMode == null && index === 0)
                      ? 0
                      : -1
                  }
                  type="button"
                >
                  <Icon size={18} aria-hidden="true" />
                  {t(`common.dynamicConfig.optionLabels.mode.${option}`, {
                    defaultValue: modeMeta?.optionLabels?.[option] ?? option,
                  })}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
