import { useForm, useWatch } from "react-hook-form";

import { useDynamicConfigFields } from "./use-dynamic-config-fields";
import { useDynamicConfigSchema } from "./use-dynamic-config-schema";
import { useDynamicConfigSubmit } from "./use-dynamic-config-submit";
import {
  useKeepEnumValuesAllowed,
  useRecheckErrors,
  useResetOnSchemaChange,
} from "./use-dynamic-config-sync";
import type {
  DynamicConfigValidationMessages,
  DynamicConfigValues,
  FieldMeta,
  JsonConfigMeta,
  JsonConfigSchema,
  JsonSchemaProperty,
  JsonSchemaType,
  UseDynamicConfigFormInput,
} from "../model/form-types";

export { getPrimaryType } from "../model/form-types";

export type {
  DynamicConfigValidationMessages,
  DynamicConfigValues,
  FieldMeta,
  JsonConfigMeta,
  JsonConfigSchema,
  JsonSchemaProperty,
  JsonSchemaType,
  UseDynamicConfigFormInput,
};

export {
  buildAjvResolver,
  buildDefaultValues,
  buildFieldMeta,
  getOrderedFieldNames,
  getVisibleConfigFields,
  isJsonConfigSchema,
  sanitizeConfigValues,
} from "../model/form-schema";

const EMPTY_PRESERVED_FIELDS: readonly string[] = [];

export function useDynamicConfigForm({
  configSchema,
  configDefaults,
  configMeta,
  schemaKey,
  autoResetOnSchemaChange = true,
  preserveFieldsOnSchemaChange = EMPTY_PRESERVED_FIELDS,
  formOptions,
}: UseDynamicConfigFormInput) {
  const {
    configSchema: safeConfigSchema,
    isReady,
    schemaKey: resolvedSchemaKey,
    resolver,
    defaultValues,
    requiredFields,
    properties,
    orderedFieldNames,
    fieldMetas,
  } = useDynamicConfigSchema({
    configSchema,
    configDefaults,
    configMeta,
    schemaKey,
  });

  const form = useForm<DynamicConfigValues>({
    resolver,
    defaultValues,
    // Validating on blur shows errors as focus moves to a nearby control, which
    // shifts the layout mid-click and swallows the click (e.g. adding a reference).
    mode: "onSubmit",
    // `useRecheckErrors` keeps shown errors current; a field without one is left in peace until the next submit.
    reValidateMode: "onSubmit",
    ...formOptions,
  });
  const currentValues = useWatch({ control: form.control });

  useKeepEnumValuesAllowed(form, safeConfigSchema, currentValues);
  useRecheckErrors(form);
  useResetOnSchemaChange({
    form,
    schemaKey: resolvedSchemaKey,
    enabled: autoResetOnSchemaChange,
    defaultValues,
    preserveFields: preserveFieldsOnSchemaChange,
    schemaProperties: safeConfigSchema.properties,
  });

  const {
    visibleFieldNames,
    isFieldVisible,
    getFieldMeta,
    getFieldMetaForProperty,
  } = useDynamicConfigFields({
    control: form.control,
    configSchema: safeConfigSchema,
    configMeta,
    properties,
    requiredFields,
    defaultValues,
    currentValues,
  });

  const {
    cleanValues,
    isComplete,
    getCleanValues,
    handleSubmit,
    handleCleanSubmit,
  } = useDynamicConfigSubmit({
    form,
    configSchema: safeConfigSchema,
    configMeta,
    schemaKey: resolvedSchemaKey,
  });

  return {
    isReady,
    form,
    configSchema: safeConfigSchema,
    defaultValues,
    properties,
    requiredFields,
    orderedFieldNames,
    fieldMetas,
    visibleFieldNames,
    isFieldVisible,
    getFieldMeta,
    getFieldMetaForProperty,
    register: form.register,
    control: form.control,
    handleSubmit,
    handleCleanSubmit,
    formState: form.formState,
    setValue: form.setValue,
    getValues: form.getValues,
    getCleanValues,
    cleanValues,
    isComplete,
    watch: form.watch,
    reset: form.reset,
    trigger: form.trigger,
    clearErrors: form.clearErrors,
  };
}
