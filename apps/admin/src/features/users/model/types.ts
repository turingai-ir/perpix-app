import type { components } from "@/services/api/api";

export type UsersRow = components["schemas"]["UserRow"];
export type AdminPageUsersRow = components["schemas"]["AdminPageUserRow"];
export type AdminSessionResponse = components["schemas"]["SessionBody"];
export type AdminSessionListResponse =
  components["schemas"]["SessionsAnswerBody"];
export type AdminReasonRequest = { readonly reason?: string | null };
export type SuperadminDeleteUserRequest = {
  readonly reason?: string | null;
  readonly confirm_phone_number?: string;
};
export type AdminSort = "-created_at" | "created_at";

export type UserRole = "user" | "admin" | "superadmin";

export interface UsersFilterParams {
  offset?: number;
  limit?: number;
  sort?: AdminSort;
  search?: string | null;
  is_active?: boolean | null;
  is_verified?: boolean | null;
  role?: UserRole | null;
  plan_uuid?: string | null;
  created_from?: string | null;
  created_to?: string | null;
  resource_uuid?: string | null;
  user_uuid?: string | null;
}
