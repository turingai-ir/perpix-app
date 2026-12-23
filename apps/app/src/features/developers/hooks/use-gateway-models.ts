import { useMemo } from "react";

import type { SchemaLlmPublicModelResponse } from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

export function useGatewayModels() {
  const { useQuery } = useReactQueryApi();
  const query = useQuery("get", "/api/v1/llm-gateway/models");
  // An older core-api may still be serving without `public_id`; `name` is what it
  // accepts there, so no card or setup command ever reads "undefined".
  const data = useMemo(
    () =>
      (query.data as readonly SchemaLlmPublicModelResponse[] | undefined)?.map(
        (model) => ({ ...model, public_id: model.public_id || model.name }),
      ),
    [query.data],
  );
  return { ...query, data };
}
