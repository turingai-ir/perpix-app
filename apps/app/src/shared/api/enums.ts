import type {
  paths,
  SchemaLlmRefusal,
  SchemaLlmRequest,
  SchemaPaymentBody,
  SchemaPlanBody,
  SchemaTask,
  SchemaTaskError,
  SchemaTokenBody,
  SchemaTransactionBody,
  SchemaTranscriptRequest,
} from "./api";
import { taskErrorReasonValues } from "./api";

export type AiRegistryModelSupportedTypesEnumValue =
  SchemaTask["task_type"];
export type AiRegistryModelSupportedTypesEnumKey =
  AiRegistryModelSupportedTypesEnumValue;

export const AiRegistryModelSupportedTypesEnumMap = {
  TEXT: "TEXT",
  IMAGE: "IMAGE",
  AUDIO: "AUDIO",
  VIDEO: "VIDEO",
} as const satisfies Record<
  AiRegistryModelSupportedTypesEnumValue,
  AiRegistryModelSupportedTypesEnumValue
>;

export const GenerationFailureActionEnumMap = {
  MODIFY_INPUT: "MODIFY_INPUT",
  RETRY_LATER: "RETRY_LATER",
  RETRY_NOW: "RETRY_NOW",
  CONTACT_SUPPORT: "CONTACT_SUPPORT",
} as const satisfies Record<
  SchemaTaskError["action"],
  SchemaTaskError["action"]
>;

export const GenerationFailureReasonEnumMap = {
  CONTENT_POLICY: "CONTENT_POLICY",
  INVALID_INPUT: "INVALID_INPUT",
  RATE_LIMITED: "RATE_LIMITED",
  PROVIDER_UNAVAILABLE: "PROVIDER_UNAVAILABLE",
  PROVIDER_TIMEOUT: "PROVIDER_TIMEOUT",
  PROVIDER_OUT_OF_CREDIT: "PROVIDER_OUT_OF_CREDIT",
  PROVIDER_AUTH_FAILED: "PROVIDER_AUTH_FAILED",
  PLATFORM_CONFIGURATION: "PLATFORM_CONFIGURATION",
  PROVIDER_FAILED: "PROVIDER_FAILED",
  INTERNAL: "INTERNAL",
  OPERATOR: "OPERATOR",
} as const satisfies Record<
  SchemaTaskError["reason"],
  SchemaTaskError["reason"]
>;

export const generationFailureReasonEnumValues = taskErrorReasonValues;

export const SupportedCurrencyMap = {
  IRR: "IRR",
} as const satisfies Record<
  SchemaPaymentBody["currency"],
  SchemaPaymentBody["currency"]
>;

export const WalletTransactionTypeEnumMap = {
  DEPOSIT: "DEPOSIT",
  WITHDRAW: "WITHDRAW",
  REFUND: "REFUND",
} as const satisfies Record<
  SchemaTransactionBody["type"],
  SchemaTransactionBody["type"]
>;

export type SchemaGenerationFailureReasonEnum = SchemaTaskError["reason"];
export type SchemaLlmRefusalReasonEnum = SchemaLlmRefusal["reason"];
export type SchemaLlmRequestStatusEnum = SchemaLlmRequest["status"];
export type SchemaMachineScope = SchemaTokenBody["scopes"][number];
export type SchemaStudioTranscriptLanguage = NonNullable<
  SchemaTranscriptRequest["language"]
>;
export type SchemaSubscriptionKind = SchemaPlanBody["kind"];
export type SchemaSupportedCurrency = SchemaPaymentBody["currency"];
export type SchemaWalletOperationSourceEnum = NonNullable<
  NonNullable<
    paths["/api/v1/wallet/transactions"]["get"]["parameters"]["query"]
  >["source"]
>;
export type SchemaWalletTransactionTypeEnum = SchemaTransactionBody["type"];
