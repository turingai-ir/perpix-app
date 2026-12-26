import { useCallback } from "react";
import type { UseFormReturn } from "react-hook-form";

import {
  getVisibleConfigFields,
  isConfigValid,
  sanitizeConfigValues,
  stripUndefinedDeep,
} from "../model/form-schema";
import type {
  DynamicConfigValues,
  JsonConfigMeta,
  JsonConfigSchema,
} from "../model/form-types";

interface UseDynamicConfigSubmitInput {
  form: UseFormReturn<DynamicConfigValues>;
  configSchema: JsonConfigSchema;
  configMeta?: JsonConfigMeta | null;
  schemaKey: string | number;
}

/** Provides visibility-aware sanitization, completeness checks, and submit wrappers. */
export function useDynamicConfigSubmit({
  form,
  configSchema,
  configMeta,
  schemaKey,
}: UseDynamicConfigSubmitInput) {
  // Uses the same UI-rule visibility as the resolver, so fields hidden by
  // uischema rules do not get their schema default sent.
  const cleanValues = useCallback(
    (values: DynamicConfigValues) => {
      const stripped = stripUndefinedDeep(values);
      return sanitizeConfigValues(configSchema, stripped, {
        visibleFields: getVisibleConfigFields(
          configSchema,
          stripped,
          configMeta,
        ),
      });
    },
    [configMeta, configSchema],
  );

  /**
   * Whether values already satisfy a schema (the model's own unless another is given), by the rules the form submits
   * under and without touching its errors or touched state.
   */
  const isComplete = useCallback(
    (values: DynamicConfigValues, schema?: JsonConfigSchema) =>
      isConfigValid(schema ?? configSchema, stripUndefinedDeep(values), {
        cacheKey: schema ? undefined : schemaKey,
        configMeta,
      }),
    [configMeta, schemaKey, configSchema],
  );

  const getCleanValues = useCallback(
    () => cleanValues(form.getValues()),
    [cleanValues, form],
  );

  const handleSubmit: typeof form.handleSubmit = useCallback(
    (onValid, onInvalid) => {
      return form.handleSubmit(
        (values, event) => onValid(cleanValues(values), event),
        onInvalid,
      );
    },
    [cleanValues, form],
  );

  const handleCleanSubmit = useCallback(
    (
      onValid: (values: DynamicConfigValues) => void | Promise<void>,
      onInvalid?: Parameters<typeof form.handleSubmit>[1],
    ) => {
      return handleSubmit((values) => onValid(values), onInvalid);
    },
    [handleSubmit],
  );

  return {
    cleanValues,
    isComplete,
    getCleanValues,
    handleSubmit,
    handleCleanSubmit,
  };
}
