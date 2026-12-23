import type { SchemaLlmUserDailyUsageResponse } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

export function useGatewayDailyUsage(days: number) {
  const { useQuery } = useReactQueryApi();
  const query = useQuery("get", "/api/v1/llm-gateway/usage/daily", {
    params: { query: { days } },
  });
  return {
    ...query,
    data: query.data as SchemaLlmUserDailyUsageResponse | undefined,
  };
}
