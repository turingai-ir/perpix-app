import { useReactQueryApi } from "@/shared/hooks/app";
import { rqClient } from "@/shared/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export const userQueryOptions = () => ({
  ...rqClient.queryOptions("get", "/api/v1/user/me", undefined),
  meta: { bootBlocking: true },
});

export const useUser = () => {
  return useQuery(userQueryOptions());
};

export const useEditUserInfo = () => {
  const queryClient = useQueryClient();
  const { useMutation, queryOptions } = useReactQueryApi();
  return useMutation("patch", "/api/v1/user/me", {
    onSuccess: (user) => {
      queryClient.setQueryData(
        queryOptions("get", "/api/v1/user/me", undefined).queryKey,
        user,
      );
    },
  });
};
