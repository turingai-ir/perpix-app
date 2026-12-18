import { useQuery as useTanstackQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  apiClient,
  type SchemaApiTokenResponse,
  type SchemaLlmKeyUsageSchema,
} from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

const LLM_SCOPE = "llm_gateway:write" as const;
/** The longest life core-api allows; a user removes a key sooner whenever they like. */
const KEY_LIFETIME_DAYS = 365;

const PAGE_SIZE = 100;

/** Every token page: revoked and other-scope tokens count too, so a live key can be on a later one. */
async function fetchAllTokens(signal: AbortSignal) {
  const tokens: SchemaApiTokenResponse[] = [];
  let hasNext = true;
  while (hasNext) {
    const { data } = await apiClient.GET("/api/v1/auth/api-tokens", {
      params: { query: { limit: PAGE_SIZE, offset: tokens.length } },
      signal,
    });
    const items = (data?.items ?? []) as readonly SchemaApiTokenResponse[];
    tokens.push(...items);
    hasNext = Boolean(data?.has_next) && items.length > 0;
  }
  return tokens;
}

export interface NewApiKey {
  name: string;
  dailyLimit?: number;
  monthlyLimit?: number;
}

/** The user's live LLM API keys with what each spent today and this Persian month. */
export function useApiKeys() {
  const { useQuery, useMutation } = useReactQueryApi();
  const keys = useTanstackQuery({
    queryKey: ["get", "/api/v1/auth/api-tokens", "all"],
    queryFn: ({ signal }) => fetchAllTokens(signal),
  });
  const usage = useQuery("get", "/api/v1/llm-gateway/keys/usage");
  const create = useMutation("post", "/api/v1/auth/api-tokens");
  const revoke = useMutation("delete", "/api/v1/auth/api-tokens/{token_uuid}");

  // The client's deep-readonly typing drops array types; restate them.
  const usageRows = (usage.data ?? []) as readonly SchemaLlmKeyUsageSchema[];
  const usageByKey = new Map(
    usageRows.map((entry) => [entry.token_uuid, entry]),
  );
  const [openedAt] = useState(() => Date.now());
  // Until usage has arrived the spend is unknown (null), not zero.
  const unused = usage.data ? 0 : null;
  const items = (keys.data ?? [])
    .filter(
      (key) =>
        key.scopes.includes(LLM_SCOPE) &&
        !key.revoked_at &&
        Date.parse(key.expires_at) > openedAt,
    )
    .map((key) => ({
      ...key,
      today: usageByKey.get(key.uuid)?.today_usdmicro ?? unused,
      month: usageByKey.get(key.uuid)?.month_usdmicro ?? unused,
    }));

  const refresh = () => {
    void keys.refetch();
    void usage.refetch();
  };

  return {
    items,
    isLoading: keys.isPending,
    isError: keys.isError,
    refresh,
    isUsageError: usage.isError && !usage.data,
    retryUsage: () => void usage.refetch(),
    isCreating: create.isPending,
    isRevoking: revoke.isPending,
    /** Resolves to the raw key, which core-api returns this once only. */
    createKey: async ({ name, dailyLimit, monthlyLimit }: NewApiKey) => {
      const created = await create.mutateAsync({
        body: {
          name,
          scopes: [LLM_SCOPE],
          expires_in_days: KEY_LIFETIME_DAYS,
          daily_limit_usdmicro: dailyLimit,
          monthly_limit_usdmicro: monthlyLimit,
        },
      });
      refresh();
      return created.token;
    },
    revokeKey: async (uuid: string) => {
      await revoke.mutateAsync({ params: { path: { token_uuid: uuid } } });
      refresh();
    },
  };
}

export type ApiKeyItem = ReturnType<typeof useApiKeys>["items"][number];
