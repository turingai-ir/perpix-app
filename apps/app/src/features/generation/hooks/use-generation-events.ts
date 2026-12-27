import { useEffect, useRef } from "react";

import {
  type GeneratedMediaField,
  isAiTaskMessageReady,
  isAiTaskMessageTerminal,
} from "../model/task-message-status";

import type { SchemaAiTaskMessageResponse } from "@/shared/api";
import { trackEvent } from "@/shared/lib/analytics";

/**
 * Records how a generation ended, once, and only for one the user waited for
 * here: opening an old conversation is not a new result.
 */
export function useGenerationEvents(
  message: SchemaAiTaskMessageResponse | undefined,
  generatedMediaField: GeneratedMediaField,
) {
  const awaitedUuidRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!message) return;
    if (!isAiTaskMessageTerminal(message, generatedMediaField)) {
      awaitedUuidRef.current = message.uuid;
      return;
    }
    if (awaitedUuidRef.current !== message.uuid) return;
    awaitedUuidRef.current = undefined;
    trackEvent(
      isAiTaskMessageReady(message, generatedMediaField)
        ? "generation_success"
        : "generation_failed",
    );
  }, [generatedMediaField, message]);
}
