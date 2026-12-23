import type { SchemaLlmPublicModelResponse } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

export function useGatewayModels() {
  const { useQuery } = useReactQueryApi();
  const query = useQuery("get", "/api/v1/llm-gateway/models");
  return {
    ...query,
    data: query.data as readonly SchemaLlmPublicModelResponse[] | undefined,
  };
}
