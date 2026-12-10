import { useCallback, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";

import {
  buildAjvResolver,
  buildDefaultValues,
  buildFieldMeta,
  createValidationMessages,
  EMPTY_CONFIG_SCHEMA,
  getOrderedFieldNames,
  getVisibleConfigFields,
  isConfigValid,
  sanitizeConfigValues,
  stripUndefinedDeep,
} from "../model/form-schema";
import {
  useKeepEnumValuesAllowed,
  useResetOnSchemaChange,
} from "./use-dynamic-config-sync";

const EMPTY_PRESERVED_FIELDS: readonly string[] = [];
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

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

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

export function useDynamicConfigForm({
  configSchema,
  configDefaults,
  configMeta,
  schemaKey,
  autoResetOnSchemaChange = true,
  preserveFieldsOnSchemaChange = EMPTY_PRESERVED_FIELDS,
  formOptions,
}: UseDynamicConfigFormInput) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const safeConfigSchema = configSchema ?? EMPTY_CONFIG_SCHEMA;

  const isReady = Boolean(configSchema?.properties);

  const resolvedSchemaKey =
    schemaKey ?? configSchema?.$id ?? "empty-dynamic-config-schema";

  const validationMessages = useMemo<DynamicConfigValidationMessages>(() => {
    return createValidationMessages(t);
  }, [t]);

  const resolver = useMemo(() => {
    return buildAjvResolver(safeConfigSchema, validationMessages, {
      cacheKey: resolvedSchemaKey,
      configMeta,
    });
  }, [safeConfigSchema, validationMessages, resolvedSchemaKey, configMeta]);

  const defaultValues = useMemo(() => {
    return buildDefaultValues(safeConfigSchema, configDefaults);
  }, [safeConfigSchema, configDefaults]);

  const requiredFields = useMemo(() => {
    return safeConfigSchema.required ?? [];
  }, [safeConfigSchema]);

  const properties = useMemo(() => {
    return safeConfigSchema.properties ?? {};
  }, [safeConfigSchema]);

  const orderedFieldNames = useMemo(() => {
    return getOrderedFieldNames(safeConfigSchema, configMeta);
  }, [safeConfigSchema, configMeta]);

  const fieldMetas = useMemo(() => {
    return orderedFieldNames.map((name) =>
      buildFieldMeta({
        name,
        prop: properties[name],
        requiredFields,
        defaultValues: defaultValues as Record<string, unknown>,
        configMeta,
        configSchema: safeConfigSchema,
        values: defaultValues as Record<string, unknown>,
      }),
    );
  }, [
    orderedFieldNames,
    properties,
    requiredFields,
    defaultValues,
    configMeta,
    safeConfigSchema,
  ]);

  const form = useForm<DynamicConfigValues>({
    resolver,
    defaultValues,
    // Validating on blur shows errors as focus moves to a nearby control, which
    // shifts the layout mid-click and swallows the click (e.g. adding a reference).
    mode: "onSubmit",
    reValidateMode: "onChange",
    ...formOptions,
  });
  const currentValues = useWatch({ control: form.control });

  useKeepEnumValuesAllowed(form, safeConfigSchema, currentValues);
  useResetOnSchemaChange({
    form,
    schemaKey: resolvedSchemaKey,
    enabled: autoResetOnSchemaChange,
    defaultValues,
    preserveFields: preserveFieldsOnSchemaChange,
    schemaProperties: safeConfigSchema.properties,
  });

  const visibleFieldSignature = useWatch({
    control: form.control,
    compute: (values) => {
      return [...getVisibleConfigFields(safeConfigSchema, values, configMeta)]
        .sort()
        .join("\u0000");
    },
  });
  const visibleFieldNames = useMemo(
    () =>
      new Set(
        visibleFieldSignature ? visibleFieldSignature.split("\u0000") : [],
      ),
    [visibleFieldSignature],
  );

  const isFieldVisible = useCallback(
    (fieldName: string) => {
      return visibleFieldNames.has(fieldName);
    },
    [visibleFieldNames],
  );

  const getFieldMeta = useCallback(
    (fieldName: string): FieldMeta | undefined => {
      const prop = properties[fieldName];

      if (!prop) return undefined;

      return buildFieldMeta({
        name: fieldName,
        prop,
        requiredFields,
        defaultValues: defaultValues as Record<string, unknown>,
        configMeta,
        configSchema: safeConfigSchema,
        values: currentValues,
      });
    },
    [
      properties,
      requiredFields,
      defaultValues,
      configMeta,
      safeConfigSchema,
      currentValues,
    ],
  );

  const getFieldMetaForProperty = useCallback(
    (
      fieldName: string,
      prop: JsonSchemaProperty,
      defaultValue?: unknown,
    ): FieldMeta => {
      return buildFieldMeta({
        name: fieldName,
        prop,
        requiredFields: prop.required ?? [],
        defaultValues: {
          [fieldName]: defaultValue,
        },
        configMeta,
        values: currentValues,
      });
    },
    [configMeta, currentValues],
  );

  // Uses the same UI-rule visibility as the resolver, so fields hidden by
  // uischema rules do not get their schema default sent.
  const cleanConfigValues = useCallback(
    (values: DynamicConfigValues) => {
      const stripped = stripUndefinedDeep(values);
      return sanitizeConfigValues(safeConfigSchema, stripped, {
        visibleFields: getVisibleConfigFields(
          safeConfigSchema,
          stripped,
          configMeta,
        ),
      });
    },
    [configMeta, safeConfigSchema],
  );

  /**
   * Whether values already satisfy a schema (the model's own unless another is given), by the rules the form submits
   * under and without touching its errors or touched state.
   */
  const isComplete = useCallback(
    (values: DynamicConfigValues, schema?: JsonConfigSchema) =>
      isConfigValid(schema ?? safeConfigSchema, stripUndefinedDeep(values), {
        cacheKey: schema ? undefined : resolvedSchemaKey,
        configMeta,
      }),
    [configMeta, resolvedSchemaKey, safeConfigSchema],
  );

  const getCleanValues = useCallback(
    () => cleanConfigValues(form.getValues()),
    [cleanConfigValues, form],
  );

  const handleSubmit: typeof form.handleSubmit = useCallback(
    (onValid, onInvalid) => {
      return form.handleSubmit(
        (values, event) => onValid(cleanConfigValues(values), event),
        onInvalid,
      );
    },
    [cleanConfigValues, form],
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
    cleanValues: cleanConfigValues,
    isComplete,
    watch: form.watch,
    reset: form.reset,
    trigger: form.trigger,
    clearErrors: form.clearErrors,
  };
}
