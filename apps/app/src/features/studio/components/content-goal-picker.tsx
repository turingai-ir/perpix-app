import {
  ToggleGroup,
  ToggleGroupItem,
} from "@perpix/ui/components/toggle-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import {
  CONTENT_GOALS,
  isContentGoal,
  type ContentGoal,
} from "../model/content-goal";

interface ContentGoalPickerProps {
  value: ContentGoal | null;
  onChange: (goal: ContentGoal) => void;
  disabled?: boolean;
  /** Compact heading shown above the choices (optional when placed inside a titled section). */
  showLabel?: boolean;
}

/** Two-option Studio goal selector. Changes UI ordering and defaults only; no feature is ever removed. */
export function ContentGoalPicker({
  value,
  onChange,
  disabled,
  showLabel = true,
}: ContentGoalPickerProps) {
  const { t } = useAppTranslate();
  return (
    <div className="flex flex-col gap-2">
      {showLabel ? (
        <Typography variant="subhead" weight="medium">
          {t("features.studio.contentGoal.question")}
        </Typography>
      ) : null}
      <ToggleGroup
        aria-label={t("features.studio.contentGoal.question")}
        className="w-full"
        disabled={disabled}
        value={value ? [value] : []}
        onValueChange={([next]) => {
          if (isContentGoal(next)) onChange(next);
        }}
      >
        {CONTENT_GOALS.map((goal) => (
          <ToggleGroupItem key={goal} value={goal} className="flex-1">
            {t(`features.studio.contentGoal.options.${goal}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Typography variant="footnote" tone="muted">
        {t("features.studio.contentGoal.hint")}
      </Typography>
    </div>
  );
}
