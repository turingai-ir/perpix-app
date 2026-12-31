import { useMemo } from "react";

import {
  buildAjvResolver,
  buildDefaultValues,
  buildFieldMeta,
  createValidationMessages,
  EMPTY_CONFIG_SCHEMA,
  getOrderedFieldNames,
} from "../model/form-schema";
import type {
  DynamicConfigValidationMessages,
  UseDynamicConfigFormInput,
} from "../model/form-types";

import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

type UseDynamicConfigSchemaInput = Pick<
  UseDynamicConfigFormInput,
  "configSchema" | "configDefaults" | "configMeta" | "schemaKey"
>;

/** Derives normalized schema metadata, default values, and the AJV resolver. */
export function useDynamicConfigSchema({
  configSchema,
  configDefaults,
  configMeta,
  schemaKey,
}: UseDynamicConfigSchemaInput) {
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

  return {
    configSchema: safeConfigSchema,
    isReady,
    schemaKey: resolvedSchemaKey,
    resolver,
    defaultValues,
    requiredFields,
    properties,
    orderedFieldNames,
    fieldMetas,
  };
}
