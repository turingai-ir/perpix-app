import { useQuery as useTanstackQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import {
  apiClient,
  type SchemaApiTokenResponse,
  type SchemaLlmKeyUsageSchema,
  type SchemaMachineScope,
} from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";
import { trackEvent } from "@/shared/lib/analytics";
import { DEFAULT_KEY_EXPIRY_DAYS, MAX_ACTIVE_API_KEYS } from "../model/presets";

const LLM_SCOPE = "llm_gateway:write" as const;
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

/** One cache entry for every reader of the key list. */
export const allTokensQuery = {
  queryKey: ["get", "/api/v1/auth/api-tokens", "all"],
  queryFn: ({ signal }: { signal: AbortSignal }) => fetchAllTokens(signal),
};

export interface NewApiKey {
  name: string;
  scopes?: readonly SchemaMachineScope[];
  dailyLimit?: number;
  monthlyLimit?: number;
  expiresInDays?: number;
}

export interface UpdateApiKey {
  uuid: string;
  name: string;
  dailyLimit?: number;
  monthlyLimit?: number;
}

/** The user's live LLM API keys with what each spent today and this Persian month. */
export function useApiKeys() {
  const { useQuery, useMutation } = useReactQueryApi();
  const keys = useTanstackQuery(allTokensQuery);
  const usage = useQuery("get", "/api/v1/llm-gateway/keys/usage");
  const create = useMutation("post", "/api/v1/auth/api-tokens");
  const update = useMutation("patch", "/api/v1/auth/api-tokens/{token_uuid}");
  const revoke = useMutation("delete", "/api/v1/auth/api-tokens/{token_uuid}");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const updateNow = () => setNow(Date.now());
    const id = window.setInterval(updateNow, 60_000);
    window.addEventListener("focus", updateNow);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", updateNow);
    };
  }, []);

  // The client's deep-readonly typing drops array types; restate them.
  const usageRows = (usage.data ?? []) as readonly SchemaLlmKeyUsageSchema[];
  const usageByKey = new Map(
    usageRows.map((entry) => [entry.token_uuid, entry]),
  );
  // Until usage has arrived the spend is unknown (null), not zero.
  const unused = usage.data ? 0 : null;
  const items = (keys.data ?? [])
    .filter((key) => !key.revoked_at && Date.parse(key.expires_at) > now)
    .map((key) => ({
      ...key,
      today: usageByKey.get(key.uuid)?.today_usdmicro ?? unused,
      month: usageByKey.get(key.uuid)?.month_usdmicro ?? unused,
    }));

  const activeAllScopeCount = (keys.data ?? []).filter(
    (key) => !key.revoked_at && Date.parse(key.expires_at) > now,
  ).length;

  const totalToday = usage.data
    ? usageRows.reduce((sum, row) => sum + row.today_usdmicro, 0)
    : null;
  const totalMonth = usage.data
    ? usageRows.reduce((sum, row) => sum + row.month_usdmicro, 0)
    : null;

  const refresh = async () => {
    setNow(Date.now());
    await Promise.all([keys.refetch(), usage.refetch()]);
  };

  return {
    items,
    allKeysById: new Map((keys.data ?? []).map((k) => [k.uuid, k])),
    activeCount: activeAllScopeCount,
    maxKeys: MAX_ACTIVE_API_KEYS,
    totalToday,
    totalMonth,
    now,
    isLoading: keys.isPending,
    isError: keys.isError,
    refresh,
    isUsageError: usage.isError && !usage.data,
    retryUsage: () => void usage.refetch(),
    isCreating: create.isPending,
    isUpdating: update.isPending,
    isRevoking: revoke.isPending,
    /** Resolves to the new key with its raw `token`, which core-api returns this once only. */
    createKey: async ({
      name,
      scopes = [LLM_SCOPE],
      dailyLimit,
      monthlyLimit,
      expiresInDays = DEFAULT_KEY_EXPIRY_DAYS,
    }: NewApiKey) => {
      const created = await create.mutateAsync({
        body: {
          name,
          scopes: [...scopes],
          expires_in_days: expiresInDays,
          daily_limit_usdmicro: dailyLimit,
          monthly_limit_usdmicro: monthlyLimit,
        },
      });
      await refresh();
      trackEvent("api_key_created");
      return { uuid: created.uuid, token: created.token };
    },
    updateKey: async ({
      uuid,
      name,
      dailyLimit,
      monthlyLimit,
    }: UpdateApiKey) => {
      await update.mutateAsync({
        params: { path: { token_uuid: uuid } },
        body: {
          name,
          daily_limit_usdmicro: dailyLimit ?? null,
          monthly_limit_usdmicro: monthlyLimit ?? null,
        },
      });
      await refresh();
    },
    revokeKey: async (uuid: string) => {
      await revoke.mutateAsync({ params: { path: { token_uuid: uuid } } });
      await refresh();
    },
  };
}

export type ApiKeyItem = ReturnType<typeof useApiKeys>["items"][number];
