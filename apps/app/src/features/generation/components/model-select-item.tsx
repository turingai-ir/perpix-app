import { LockIcon } from "@animateicons/react/lucide";

import { SelectItem } from "@perpix/ui/components/select";
import { cn } from "@/shared/lib/utils";
import type { SchemaAiRegistryModelSummary } from "@/shared/api";
import { isModelAllowed } from "@/features/generation/model/model-access";

interface ModelSelectItemProps {
  model: SchemaAiRegistryModelSummary;
  allowedModelNames?: readonly string[] | null;
  upgradeLabel: string;
}

export const ModelSelectItem = ({
  model,
  allowedModelNames,
  upgradeLabel,
}: ModelSelectItemProps) => {
  const isAllowed = isModelAllowed(model, allowedModelNames);

  return (
    <SelectItem
      key={model.uuid}
      value={model.uuid}
      className={cn(!isAllowed && "opacity-70")}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate">{model.display_name ?? model.name}</span>
        {!isAllowed && (
          <span className="ms-auto inline-flex shrink-0 items-center gap-1 rounded-sm bg-warning/10 px-1.5 py-0.5 text-caption text-warning">
            <LockIcon className="size-3" />
            {upgradeLabel}
          </span>
        )}
      </span>
    </SelectItem>
  );
};
