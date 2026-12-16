import type {
  AiRegistryModelSupportedTypesEnumValue,
  SchemaAiRegistryModelSummary,
} from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";
import {
  resolveAllowedModelNames,
  useActiveSubscription,
} from "@/features/pricing";
import { isModelAllowed } from "../model/model-access";

/** How many models of these outputs the user's plan keeps closed: the honest number behind an upgrade pitch. */
export const useLockedModelCount = (
  supportedOutputs: Array<AiRegistryModelSupportedTypesEnumValue>,
): number => {
  const { useQuery } = useReactQueryApi();
  const core = useActiveSubscription().data;
  const caption = useActiveSubscription(true, "caption").data;
  const models = useQuery("get", "/api/v1/ai-registry/models", {
    params: { query: { supported_outputs: supportedOutputs } },
  }).data as Array<SchemaAiRegistryModelSummary> | undefined;
  const allowed = resolveAllowedModelNames(core, caption);
  if (!models || !allowed) return 0;
  return models.filter((model) => !isModelAllowed(model, allowed)).length;
};
