import type { SchemaPublicExchangeRateResponse } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

export function useExchangeRate() {
  const { useQuery } = useReactQueryApi();
  const query = useQuery("get", "/api/v1/currency-exchange-rate");
  return {
    ...query,
    data: query.data as SchemaPublicExchangeRateResponse | undefined,
  };
}
