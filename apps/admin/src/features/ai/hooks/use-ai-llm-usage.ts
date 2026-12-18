import { useReactQueryApi } from "@/hooks";
import type { components } from "@/services/api/api";

export type AiLlmUsage = components["schemas"]["LlmUsageReportSchema"];

export function useAiLlmUsage(days: number) {
  const api = useReactQueryApi();
  const { data, isLoading, isError, refetch } = api.useQuery(
    "get",
    "/api/admin/v1/llm-gateway/usage",
    { params: { query: { days } } },
  );

  return {
    report: data as AiLlmUsage | undefined,
    isLoading,
    isError,
    refetch,
  };
}
