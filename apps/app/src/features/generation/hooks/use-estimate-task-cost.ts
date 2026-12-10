import { useEffect, useMemo, useState } from "react";
import { useWatch } from "react-hook-form";

import type { DynamicConfigForm } from "@/features/dynamic-config";
import type { useModel } from "@/features/generation/hooks/use-model";
import type { AiRegistryModelSupportedTypesEnumValue } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

const ESTIMATE_DEBOUNCE_MS = 250;
const NON_PRICED_TEXT_FIELDS = new Set(["prompt", "negative_prompt"]);

function serializeEstimateConfig(values: Record<string, unknown>): string {
  const normalized: Record<string, unknown> = {};
  for (const key of Object.keys(values).sort()) {
    if (NON_PRICED_TEXT_FIELDS.has(key)) continue;
    const value = values[key];
    if (value === undefined) continue;
    normalized[key] = value;
  }
  return JSON.stringify(normalized);
}

type DebouncedTarget = {
  configJson: string;
  modelUuid: string | undefined;
  taskType: AiRegistryModelSupportedTypesEnumValue | undefined;
};

/**
 * Queries the backend cost estimate for the active model and current dynamic
 * form configuration, debouncing config edits and ignoring prompt keystrokes.
 */
export function useEstimateTaskCost({
  dynamicForm,
  model,
  taskType,
}: {
  dynamicForm: DynamicConfigForm;
  model: ReturnType<typeof useModel>;
  taskType: AiRegistryModelSupportedTypesEnumValue | undefined;
}) {
  const { useQuery } = useReactQueryApi();
  const watchedValues = useWatch({ control: dynamicForm.control }) as Record<
    string,
    unknown
  >;

  const modelUuid = model.currentModel;
  const isModelReady =
    Boolean(modelUuid) &&
    Boolean(taskType) &&
    dynamicForm.isReady &&
    model.modelState.data?.uuid === modelUuid &&
    !model.modelState.isPlaceholderData &&
    !model.modelState.isError;

  const configJson = useMemo(
    () => (isModelReady ? serializeEstimateConfig(watchedValues) : "{}"),
    [isModelReady, watchedValues],
  );

  const [debounced, setDebounced] = useState<DebouncedTarget>({
    configJson,
    modelUuid,
    taskType,
  });

  useEffect(() => {
    if (!isModelReady) return;
    const isSameModel =
      debounced.modelUuid === modelUuid && debounced.taskType === taskType;
    if (isSameModel && debounced.configJson === configJson) return;

    const timer = setTimeout(
      () => {
        setDebounced({ configJson, modelUuid, taskType });
      },
      isSameModel ? ESTIMATE_DEBOUNCE_MS : 0,
    );
    return () => clearTimeout(timer);
  }, [
    configJson,
    debounced.configJson,
    debounced.modelUuid,
    debounced.taskType,
    isModelReady,
    modelUuid,
    taskType,
  ]);

  const parsedConfig = useMemo(() => {
    try {
      return JSON.parse(debounced.configJson) as Record<string, unknown>;
    } catch {
      return {};
    }
  }, [debounced.configJson]);

  const isDebouncedReady =
    isModelReady &&
    debounced.modelUuid === modelUuid &&
    debounced.taskType === taskType;

  const estimateQuery = useQuery(
    "post",
    "/api/v1/ai-task/estimate",
    {
      body: {
        ai_model_uuid: modelUuid ?? "",
        task_type: taskType ?? "IMAGE",
        ai_model_config: parsedConfig,
      },
    },
    {
      enabled: isDebouncedReady,
      retry: false,
      staleTime: 30_000,
    },
  );

  const estimatedCostUsdmicro =
    isDebouncedReady && !estimateQuery.isError
      ? (estimateQuery.data?.estimated_cost_usdmicro ?? null)
      : null;

  return {
    estimatedCostUsdmicro,
    isEstimating:
      isModelReady && (!isDebouncedReady || estimateQuery.isFetching),
  };
}
