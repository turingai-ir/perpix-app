import type {
  SchemaApiTokenResponse,
  SchemaLlmKeyUsageSchema,
} from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

const LLM_SCOPE = "llm_gateway:write" as const;
/** The longest life core-api allows; a user removes a key sooner whenever they like. */
const KEY_LIFETIME_DAYS = 365;

export interface NewApiKey {
  name: string;
  dailyLimit?: number;
  monthlyLimit?: number;
}

/** The user's live LLM API keys with what each spent today and this Persian month. */
export function useApiKeys() {
  const { useQuery, useMutation } = useReactQueryApi();
  const keys = useQuery("get", "/api/v1/auth/api-tokens", {
    params: { query: { limit: 100 } },
  });
  const usage = useQuery("get", "/api/v1/llm-gateway/keys/usage");
  const create = useMutation("post", "/api/v1/auth/api-tokens");
  const revoke = useMutation("delete", "/api/v1/auth/api-tokens/{token_uuid}");

  // The client's deep-readonly typing drops array types; restate them.
  const usageRows = (usage.data ?? []) as readonly SchemaLlmKeyUsageSchema[];
  const keyRows = (keys.data?.items ?? []) as readonly SchemaApiTokenResponse[];
  const usageByKey = new Map(
    usageRows.map((entry) => [entry.token_uuid, entry]),
  );
  const items = keyRows
    .filter((key) => key.scopes.includes(LLM_SCOPE) && !key.revoked_at)
    .map((key) => ({
      ...key,
      today: usageByKey.get(key.uuid)?.today_usdmicro ?? 0,
      month: usageByKey.get(key.uuid)?.month_usdmicro ?? 0,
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
