import type {
  FailedGenerationRequest,
  GenerationComposerIntent,
} from "../../model/conversation";

import type {
  AiRegistryModelSupportedTypesEnumValue,
  SchemaAiTaskMessageResponse,
} from "@/shared/api";

type ConfigDefaultsResolver = (
  lastMessageConfig: SchemaAiTaskMessageResponse["ai_model_config"] | undefined,
) => Record<string, unknown> | undefined;

export interface GenerationPromptBoxProps {
  advancedExcludedFieldNames: ReadonlySet<string>;
  configDefaultsResolver?: ConfigDefaultsResolver;
  composerIntent?: GenerationComposerIntent;
  /** Failed request whose inputs are restored into the composer once. */
  failedRequest?: FailedGenerationRequest;
  isLoading?: boolean;
  lastMessageConfig?: SchemaAiTaskMessageResponse["ai_model_config"];
  lastMessageModelUuid?: SchemaAiTaskMessageResponse["ai_model_uuid"];
  lastMessageStatus?: SchemaAiTaskMessageResponse["task_status"];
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
