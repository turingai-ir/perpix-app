import { useQueries } from "@tanstack/react-query";

import { useReactQueryApi } from "@/shared/hooks/app";
import type { GenerationComposerIntent } from "../../model/conversation";
import type { useModel } from "../../hooks/use-model";
import { isModelAllowed } from "../../model/model-access";
import { supportsIntent } from "../model/intent-support";

/** Only the registry's detail tells what a model can do, so a few likely ones are looked up, not all of them. */
const MAX_LOOKUPS = 6;

/** A model that can do what the current one cannot. It is offered, never chosen for the user. */
export function useCompatibleModel(
  model: ReturnType<typeof useModel>,
  intent: GenerationComposerIntent | undefined,
) {
  const api = useReactQueryApi();
  const input = intent?.sourceVideoId ? "VIDEO" : "IMAGE";
  const candidates = intent
    ? (model.modelsListState.data ?? [])
        .filter(
          (item) =>
            item.uuid !== model.currentModel &&
            item.supported_inputs.includes(input) &&
            isModelAllowed(item, model.allowedModelNames),
        )
        .slice(0, MAX_LOOKUPS)
    : [];
  const details = useQueries({
    queries: candidates.map(({ uuid }) =>
      api.queryOptions("get", "/api/v1/ai-registry/models/{ai_model_uuid}", {
        params: { path: { ai_model_uuid: uuid } },
      }),
    ),
  });
  const index = details.findIndex(
    ({ data }) => intent && supportsIntent(data, intent),
  );
  return {
    compatible: index >= 0 ? candidates[index] : undefined,
    isSearching: details.some(({ isLoading }) => isLoading),
  };
}
