import type { components } from "@/services/api/api";

export type SubscriptionsRow = components["schemas"]["SubscriptionRow"];
export type AdminPageSubscriptionsRow =
  components["schemas"]["AdminPageSubscriptionRow"];
export type PlansRow = components["schemas"]["PlanRow"];
export type AdminPagePlansRow = components["schemas"]["ListAnswerBody"];
export type SubscriptionPlanResponse = components["schemas"]["PlanBody"];
export type CreateSubscriptionPlanRequest = components["schemas"]["NewPlan"];
export type UpdateSubscriptionPlanRequest = components["schemas"]["PlanChange"];
export type ActivateUserSubscriptionRequest =
  components["schemas"]["ActivateInputBody"];
export type DeactivateUserSubscriptionRequest =
  components["schemas"]["DeactivateInputBody"];
export type UserSubscriptionResponse = components["schemas"]["SubscriptionBody"];
export type SubscriptionOperationRow = components["schemas"]["OperationRow"];
export type AdminPageSubscriptionOperationRow =
  components["schemas"]["AdminPageOperationRow"];
export type AdminReportBucket = components["schemas"]["ReportBucket"];
export type AdminPageAdminReportBucket =
  components["schemas"]["AdminPageReportBucket"];
export type AdminSort = "-created_at" | "created_at";

export type SubscriptionStatus =
  | "active"
  | "expired"
  | "replaced"
  | "scheduled";

export type SubscriptionKind = "core" | "caption";

export const SUBSCRIPTION_KIND_LABELS: Record<SubscriptionKind, string> = {
  core: "تولید محتوا",
  caption: "زیرنویس",
};

export interface SubscriptionsFilterParams {
  offset?: number;
  limit?: number;
  sort?: AdminSort;
  created_from?: string | null;
  created_to?: string | null;
  expires_from?: string | null;
  expires_to?: string | null;
  resource_uuid?: string | null;
  user_uuid?: string | null;
  search?: string | null;
  plan_uuid?: string | null;
  status?: SubscriptionStatus | null;
  kind?: SubscriptionKind | null;
}

export interface PlansFilterParams {
  offset?: number;
  limit?: number;
  sort?: AdminSort;
  created_from?: string | null;
  created_to?: string | null;
  resource_uuid?: string | null;
  search?: string | null;
  is_active?: boolean | null;
  is_default?: boolean | null;
  kind?: SubscriptionKind | null;
}

export interface OperationsFilterParams {
  offset?: number;
  limit?: number;
  sort?: AdminSort;
  created_from?: string | null;
  created_to?: string | null;
  actor_uuid?: string | null;
  user_uuid?: string | null;
}
