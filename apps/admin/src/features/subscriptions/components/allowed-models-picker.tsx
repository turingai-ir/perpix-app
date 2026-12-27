import { Button } from "@perpix/ui/components/button";
import { useAiModelsList } from "@/features/ai/hooks/use-ai-models-list";
import { useAppTranslate } from "@/hooks";
import { toggleModelName } from "../model/plan-settings";

interface AllowedModelsPickerProps {
  selected: readonly string[];
  onChange: (names: string[]) => void;
}

/** Active registry models as toggles, so the free-tier list is picked, not typed; a model with no price shows a warning. */
export function AllowedModelsPicker({
  selected,
  onChange,
}: AllowedModelsPickerProps) {
  const { t } = useAppTranslate();
  const { models, isLoading } = useAiModelsList({
    limit: 100,
    isActive: true,
  });
  const known = new Set(models.map((model) => model.name));
  const unknown = selected.filter((name) => !known.has(name));

  if (isLoading) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {models.map((model) => {
          const isOn = selected.includes(model.name);
          const unpriced = model.min_cost == null;
          return (
            <Button
              key={model.uuid}
              type="button"
              aria-pressed={isOn}
              onClick={() => onChange(toggleModelName(selected, model.name))}
              variant="outline"
              size="xs"
              dir="ltr"
            >
              {model.name}
              {unpriced && (
                <span className="ms-1 text-destructive">
                  {t("features.subscriptions.plans.allowedModels.noPrice", {
                    defaultValue: "بدون قیمت",
                  })}
                </span>
              )}
            </Button>
          );
        })}
      </div>
      {unknown.length > 0 && (
        <p className="text-footnote text-destructive" dir="ltr">
          {t("features.subscriptions.plans.allowedModels.unknown", {
            defaultValue: "در رجیستری فعال نیست:",
          })}{" "}
          {unknown.join(", ")}
        </p>
      )}
    </div>
  );
}
