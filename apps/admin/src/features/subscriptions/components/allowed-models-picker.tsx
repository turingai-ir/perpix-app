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
      <div className="flex flex-wrap gap-1.5">
        {models.map((model) => {
          const isOn = selected.includes(model.name);
          const unpriced = model.min_cost == null;
          return (
            <button
              key={model.uuid}
              type="button"
              aria-pressed={isOn}
              onClick={() => onChange(toggleModelName(selected, model.name))}
              className={`rounded-full border px-2.5 py-1 text-xs ${
                isOn
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border text-muted-foreground"
              }`}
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
            </button>
          );
        })}
      </div>
      {unknown.length > 0 && (
        <p className="text-xs text-destructive" dir="ltr">
          {t("features.subscriptions.plans.allowedModels.unknown", {
            defaultValue: "در رجیستری فعال نیست:",
          })}{" "}
          {unknown.join(", ")}
        </p>
      )}
    </div>
  );
}
