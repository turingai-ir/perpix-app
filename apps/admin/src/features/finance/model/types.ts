import type { components } from "@/services/api/api";

export type PaymentsRow = components["schemas"]["PaymentRow"];
export type AdminPagePaymentsRow = components["schemas"]["AdminPagePaymentRow"];
export type WalletsRow = components["schemas"]["WalletRow"];
export type AdminPageWalletsRow = components["schemas"]["AdminPageWalletRow"];
export type TransactionsRow = components["schemas"]["TransactionRow"];
export type AdminPageTransactionsRow =
  components["schemas"]["AdminPageTransactionRow"];
export type ChargeWalletRequest = components["schemas"]["CreditInputBody"];
export type CreateWalletTransactionResponse =
  components["schemas"]["CreditAnswerBody"];
export type CurrencyExchangeRateRefreshResponse =
  components["schemas"]["Shown"];
export type AdminReportBucket = components["schemas"]["ReportBucket"];
export type AdminPageAdminReportBucket =
  components["schemas"]["AdminPageReportBucket"];
export type AdminSort = "-created_at" | "created_at";
export type WalletTransactionTypeEnum = NonNullable<
  NonNullable<
    import("@/services/api/api").paths["/api/admin/v1/wallet-transactions"]["get"]["parameters"]["query"]
  >["type"]
>;
export type WalletOperationSourceEnum = NonNullable<
  NonNullable<
    import("@/services/api/api").paths["/api/admin/v1/wallet-transactions"]["get"]["parameters"]["query"]
  >["source"]
>;
export type PaymentFinancialStatus = NonNullable<
  NonNullable<
    import("@/services/api/api").paths["/api/admin/v1/payments"]["get"]["parameters"]["query"]
  >["financial_status"]
>;
export type PaymentFulfillmentStatus = NonNullable<
  NonNullable<
    import("@/services/api/api").paths["/api/admin/v1/payments"]["get"]["parameters"]["query"]
  >["fulfillment_status"]
>;

export type FinancialStatusEnum = PaymentFinancialStatus;
export type FulfillmentStatusEnum = PaymentFulfillmentStatus;

export type PaymentTargetTypeEnum = "subscription" | "wallet_topup";

export interface PaymentsFilterParams {
  offset?: number;
  limit?: number;
  sort?: AdminSort;
  created_from?: string | null;
  created_to?: string | null;
  amount_min_usdmicro?: number | null;
  amount_max_usdmicro?: number | null;
  resource_uuid?: string | null;
  user_uuid?: string | null;
  search?: string | null;
  financial_status?: FinancialStatusEnum | null;
  fulfillment_status?: FulfillmentStatusEnum | null;
  target_type?: string | null;
  needs_action?: boolean;
}

export interface WalletsFilterParams {
  offset?: number;
  limit?: number;
  sort?: AdminSort;
  created_from?: string | null;
  created_to?: string | null;
  resource_uuid?: string | null;
  user_uuid?: string | null;
}

export interface TransactionsFilterParams {
  offset?: number;
  limit?: number;
  sort?: AdminSort;
  created_from?: string | null;
  created_to?: string | null;
  amount_min_usdmicro?: number | null;
  amount_max_usdmicro?: number | null;
  resource_uuid?: string | null;
  user_uuid?: string | null;
  wallet_uuid?: string | null;
  search?: string | null;
  type?: WalletTransactionTypeEnum | null;
  source?: WalletOperationSourceEnum | null;
  direction?: "credit" | "debit" | null;
}
