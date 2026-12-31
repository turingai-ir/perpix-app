import type {
  FailedGenerationRequest,
  GenerationComposerIntent,
} from "../../model/conversation";

import type {
  AiRegistryModelSupportedTypesEnumValue,
  SchemaTaskMessage,
} from "@/shared/api";

type ConfigDefaultsResolver = (
  lastMessageConfig: SchemaTaskMessage["ai_model_config"] | undefined,
) => Record<string, unknown> | undefined;

export interface GenerationPromptBoxProps {
  advancedExcludedFieldNames: ReadonlySet<string>;
  configDefaultsResolver?: ConfigDefaultsResolver;
  composerIntent?: GenerationComposerIntent;
  /** Failed request whose inputs are restored into the composer once. */
  failedRequest?: FailedGenerationRequest;
  isLoading?: boolean;
  lastMessageConfig?: SchemaTaskMessage["ai_model_config"];
  lastMessageModelUuid?: SchemaTaskMessage["ai_model_uuid"];
  lastMessageStatus?: SchemaTaskMessage["task_status"];
  /** Return false when a guard prevents submission, so the draft stays unsent. */
  onSubmit: (
    data: Readonly<Record<string, unknown>>,
    aiModelUuid: string,
  ) => Promise<void | false> | void | false;
  onComposerIntentApplied?: (intentId: string) => void;
  successfulMessageClearKey?: string;
  promptBoxFieldNames: ReadonlySet<string>;
  supportedOutputs: AiRegistryModelSupportedTypesEnumValue[];
}
