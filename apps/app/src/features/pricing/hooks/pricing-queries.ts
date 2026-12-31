import type { SchemaSubscriptionKind } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

export const useSubscriptionPlans = (
  enabled = true,
  kind: SchemaSubscriptionKind = "core",
) => {
  const { useQuery } = useReactQueryApi();
  return useQuery(
    "get",
    "/api/v1/user/subscription/plans",
    { params: { query: { kind } } },
    { enabled },
  );
};

/** The user's subscription of `kind`; on the default plan it has no `uuid` and no `expires_at`. */
export const useActiveSubscription = (
  enabled = true,
  kind: SchemaSubscriptionKind = "core",
) => {
  const { useQuery } = useReactQueryApi();
  return useQuery(
    "get",
    "/api/v1/user/subscription/active",
    { params: { query: { kind } } },
    { enabled },
  );
};

export const usePurchaseSubscription = () => {
  const { useMutation } = useReactQueryApi();
  const mutation = useMutation("post", "/api/v1/user/subscription/purchase");
  return {
    ...mutation,
    purchase: (planUuid: string) =>
      mutation.mutateAsync({ body: { plan_uuid: planUuid } }),
  };
};
