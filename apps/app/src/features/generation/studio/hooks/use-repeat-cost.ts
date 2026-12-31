import { useMemo } from "react";

import { useWallet } from "@/features/wallet";
import { useReactQueryApi } from "@/shared/hooks/app";
import { buildRetryConfig } from "../../model/retry-config";
import { pricedValues } from "../../model/priced-schema";
import {
  getReservedCostUsdmicro,
  getShortfallTokens,
} from "../../model/wallet-balance";
import type { StudioMedia } from "../model/templates";

export interface RepeatRequest {
  config: Record<string, unknown>;
  modelUuid?: string;
}

/** What making the same thing again costs now, asked only when `enabled`. */
export function useRepeatCost(
  media: StudioMedia,
  { config, modelUuid }: RepeatRequest,
  enabled: boolean,
) {
  const { useQuery } = useReactQueryApi();
  const wallet = useWallet(enabled);
  const { data: model } = useQuery(
    "get",
    "/api/v1/ai-registry/models/{ai_model_uuid}",
    { params: { path: { ai_model_uuid: modelUuid ?? "" } } },
    { enabled: enabled && Boolean(modelUuid) },
  );
  const priced = useMemo(
    () => (model ? pricedValues(buildRetryConfig(config, model)) : {}),
    [config, model],
  );
  const estimate = useQuery(
    "post",
    "/api/v1/ai-task/estimate",
    {
      body: {
        ai_model_uuid: modelUuid ?? "",
        task_type: media,
        ai_model_config: priced,
      },
    },
    { enabled: enabled && Boolean(model), retry: false, staleTime: 30_000 },
  );
  const { data } = estimate;
  return {
    costUsdmicro: data?.estimated_cost_usdmicro,
    isLoading: enabled && !model ? true : estimate.isLoading,
    shortfallTokens: data
      ? getShortfallTokens(
          getReservedCostUsdmicro(data),
          wallet.data?.balance_usdmicro,
        )
      : 0,
  };
}
