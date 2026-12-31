import type { components } from "@/services/api/api";

export type AdminSort = "-created_at" | "created_at";

// AI Task
export type TasksRow = components["schemas"]["TaskRow"];
export type AdminPageTasksRow = components["schemas"]["AdminPageTaskRow"];
export type AiTaskTypeEnum =
  NonNullable<
    import("@/services/api/api").paths["/api/admin/v1/ai-task/tasks"]["get"]["parameters"]["query"]
  >["task_type"] &
    string;
export type MessageRow = components["schemas"]["MessageRow"];
export type AdminPageMessageRow = components["schemas"]["AdminPageMessageRow"];
export type AiTaskMessageResponse = components["schemas"]["TaskMessage"];

// AI Gateway
export type GenerationDetail = components["schemas"]["GenerationRow"];
export type AdminPageGenerationDetail =
  components["schemas"]["AdminPageGenerationRow"];
export type GenerationStatusEnum =
  components["schemas"]["GenerationRow"]["status"];
export type GenerationReviewResponse = components["schemas"]["GenerationReview"];
export type GenerationSetCostRequest =
  components["schemas"]["SetGenerationCost"];
export type GenerationExternalTaskRequest =
  components["schemas"]["FindGenerationTask"];
export type GenerationReviewReasonEnum = NonNullable<
  components["schemas"]["GenerationRow"]["review_reason"]
>;

// AI Registry Models
export type ModelsRow = components["schemas"]["ModelRow"];
export type AdminPageModelsRow = components["schemas"]["AdminPageModelRow"];
export type AiRegistryModelDetail = components["schemas"]["AdminModel"];
export type AiRegistryModelOwnerEnum = NonNullable<
  components["schemas"]["NewModel"]["model_owner"]
>;
export type AiRegistryModelSupportedTypesEnum = NonNullable<
  components["schemas"]["AdminModel"]["supported_inputs"]
>[number];
export type AiRegistryModelCreateRequest = components["schemas"]["NewModel"];
export type AiRegistryModelUpdateRequest = components["schemas"]["ModelChange"];
export type AiRegistryModelProviderLinkCreateRequest =
  components["schemas"]["NewLink"];
export type AiRegistryModelProviderLinkUpdateRequest =
  components["schemas"]["LinkChange"];
export type AiRegistryModelProviderLinkDetail =
  components["schemas"]["AdminLink"];
export type AiRegistryModelProviderOrderRequest =
  components["schemas"]["PreferInputBody"];

// AI Registry Providers
export type ProvidersRow = components["schemas"]["ProviderRow"];
export type AdminPageProvidersRow =
  components["schemas"]["AdminPageProviderRow"];
export type AiRegistryProviderDetail = components["schemas"]["ProviderBody"];
export type AiRegistryProviderNameEnum =
  components["schemas"]["NewProvider"]["name"];
export type AiRegistryProviderUnavailableReasonEnum = NonNullable<
  components["schemas"]["ProviderRow"]["unavailable_reason"]
>;
export type AiRegistryProviderKeyDetail = components["schemas"]["KeyBody"];
export type AiRegistryProviderKeyRequest = NonNullable<
  components["schemas"]["NewProvider"]["api_keys"]
>[number];
export type AiRegistryProviderCreateRequest =
  components["schemas"]["NewProvider"];
export type AiRegistryProviderUpdateRequest =
  components["schemas"]["ProviderChange"];

// Reports
export type AdminReportBucket = components["schemas"]["ReportBucket"];
export type AdminPageAdminReportBucket =
  components["schemas"]["AdminPageReportBucket"];
