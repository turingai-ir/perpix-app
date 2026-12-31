import type { components } from "@/services/api/api";

export type AdminSort = "-created_at" | "created_at";

export type SessionsRow = components["schemas"]["SessionRow"];
export type AdminPageSessionsRow = components["schemas"]["AdminPageSessionRow"];

export type TokensRow = components["schemas"]["TokenRow"];
export type AdminPageTokensRow = components["schemas"]["AdminPageTokenRow"];

export type AuditRow = components["schemas"]["AuditRow"];
export type AdminPageAuditRow = components["schemas"]["AdminPageAuditRow"];

export type AdminReportBucket = components["schemas"]["ReportBucket"];
export type AdminPageAdminReportBucket =
  components["schemas"]["AdminPageReportBucket"];

export type SecurityStatusEnum = "active" | "revoked" | "expired";
