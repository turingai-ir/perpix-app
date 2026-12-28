import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { useContentGoal } from "../hooks/use-content-goal";
import { ContentGoalPicker } from "./content-goal-picker";
import { ResponsivePanel } from "./responsive-panel";

interface StudioSettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Account-synced Studio preferences. Lets users switch their content goal at any time. */
export function StudioSettingsPanel({
  open,
  onOpenChange,
}: StudioSettingsPanelProps) {
  const { t } = useAppTranslate();
  const { goal, setGoal } = useContentGoal();

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={t("features.studio.settings.title")}
      description={t("features.studio.settings.description")}
      closeLabel={t("features.studio.close")}
    >
      <div className="flex flex-col gap-block">
        <section className="flex flex-col gap-2 rounded-card glass-flat p-inset">
          <ContentGoalPicker value={goal} onChange={setGoal} />
        </section>
        <Typography variant="footnote" tone="muted">
          {t("features.studio.settings.aiAlwaysOn")}
        </Typography>
      </div>
    </ResponsivePanel>
  );
}
