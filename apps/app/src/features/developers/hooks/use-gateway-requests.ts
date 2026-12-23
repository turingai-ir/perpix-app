import type {
  SchemaLlmRequestLogListResponse,
  SchemaLlmRequestStatusEnum,
} from "@/shared/api";
import { useReactQueryApi } from "@/shared/hooks/app";

export interface GatewayRequestsParams {
  tokenUuid?: string;
  status?: SchemaLlmRequestStatusEnum;
  generationUuid?: string;
  offset: number;
  limit: number;
}

export function useGatewayRequests(params: GatewayRequestsParams) {
  const { useQuery } = useReactQueryApi();
  const query = useQuery("get", "/api/v1/llm-gateway/requests", {
    params: {
      query: {
        token_uuid: params.tokenUuid,
        status: params.status,
        generation_uuid: params.generationUuid,
        offset: params.offset,
        limit: params.limit,
      },
    },
  });
  return {
    ...query,
    data: query.data as SchemaLlmRequestLogListResponse | undefined,
  };
}
