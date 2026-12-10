import { useEffect, useMemo, useState } from "react";
import { useWatch } from "react-hook-form";

import type {
  DynamicConfigForm,
  JsonConfigSchema,
} from "@/features/dynamic-config";
import type { useModel } from "@/features/generation/hooks/use-model";
import type { AiRegistryModelSupportedTypesEnumValue } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

const ESTIMATE_DEBOUNCE_MS = 250;
const NON_PRICED_TEXT_FIELDS = new Set(["prompt", "negative_prompt"]);

/**
 * What the backend prices: the form's own clean values, which leave out hidden fields and empty ones (an empty
 * list is not a reference), without the text it does not price.
 */
function pricedValues(values: Record<string, unknown>) {
  const priced: Record<string, unknown> = {};
  for (const key of Object.keys(values).sort()) {
    if (NON_PRICED_TEXT_FIELDS.has(key) || values[key] === undefined) continue;
    priced[key] = values[key];
  }
  return priced;
}

/** The model's schema as the estimate reads it: the same, but asking for nothing it does not price. */
function pricedSchema(schema: JsonConfigSchema): JsonConfigSchema {
  const properties = Object.fromEntries(
    Object.entries(schema.properties ?? {}).filter(
      ([name]) => !NON_PRICED_TEXT_FIELDS.has(name),
    ),
  );
  const required = schema.required?.filter(
    (name) => !NON_PRICED_TEXT_FIELDS.has(name),
  );
  return { ...schema, properties, required };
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

  const schema = useMemo(
    () => pricedSchema(dynamicForm.configSchema),
    [dynamicForm.configSchema],
  );

  const priced = useMemo(
    () =>
      isModelReady ? pricedValues(dynamicForm.cleanValues(watchedValues)) : {},
    [dynamicForm, isModelReady, watchedValues],
  );

  // A request the backend would refuse is not sent: it would only fail in the network log and leave the user
  // guessing. What is still missing is said next to the cost instead.
  const isComplete = isModelReady && dynamicForm.isComplete(priced, schema);

  const configJson = useMemo(() => JSON.stringify(priced), [priced]);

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
      enabled: isDebouncedReady && isComplete,
      retry: false,
      staleTime: 30_000,
    },
  );

  const estimatedCostUsdmicro =
    isDebouncedReady && isComplete && !estimateQuery.isError
      ? (estimateQuery.data?.estimated_cost_usdmicro ?? null)
      : null;

  return {
    estimatedCostUsdmicro,
    isEstimating:
      isModelReady &&
      isComplete &&
      (!isDebouncedReady || estimateQuery.isFetching),
    /** The model needs more from the user (a reference, say) before it can say what this request costs. */
    needsMoreInput: isModelReady && !isComplete,
  };
}
