import type {
  AiRegistryModelSupportedTypesEnumValue,
  SchemaAiRegistryModelSummary,
} from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

/** Whether any model makes a video out of this kind of file, so a next step that leads nowhere is never shown. */
export function useVideoInputSupport(
  input: AiRegistryModelSupportedTypesEnumValue,
): boolean {
  const { useQuery } = useReactQueryApi();
  const models = useQuery("get", "/api/v1/ai-registry/models", {
    params: { query: { supported_outputs: ["VIDEO"] } },
  }).data as Array<SchemaAiRegistryModelSummary> | undefined;
  return Boolean(
    models?.some((model) => model.supported_inputs.includes(input)),
  );
}
