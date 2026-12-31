import { rqClient } from "@/shared/api";

export const dashboardTasksQueryOptions = () =>
  rqClient.queryOptions("get", "/api/v1/ai-task", {
    params: { query: { offset: 0, limit: 6 } },
  });

export const modelsQueryOptions = () =>
  rqClient.queryOptions("get", "/api/v1/ai-registry/models", undefined);
