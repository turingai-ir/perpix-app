import type { SchemaLlmUserRefusalResponse } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

/** Requests turned away before any model saw them, counted per key and reason. */
export function useGatewayRefusals(days: number) {
  const { useQuery } = useReactQueryApi();
  const query = useQuery("get", "/api/v1/llm-gateway/refusals", {
    params: { query: { days } },
  });
  return {
    ...query,
    data: query.data as readonly SchemaLlmUserRefusalResponse[] | undefined,
  };
}
