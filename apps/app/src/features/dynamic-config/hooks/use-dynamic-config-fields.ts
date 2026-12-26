import { useCallback, useMemo } from "react";
import { useWatch, type Control, type DefaultValues } from "react-hook-form";

import { buildFieldMeta, getVisibleConfigFields } from "../model/form-schema";
import type {
  DynamicConfigValues,
  FieldMeta,
  JsonConfigMeta,
  JsonConfigSchema,
  JsonSchemaProperty,
} from "../model/form-types";

interface UseDynamicConfigFieldsInput {
  control: Control<DynamicConfigValues>;
  configSchema: JsonConfigSchema;
  configMeta?: JsonConfigMeta | null;
  properties: JsonConfigSchema["properties"];
  requiredFields: readonly string[];
  defaultValues: DefaultValues<DynamicConfigValues>;
  currentValues: DynamicConfigValues;
}

/** Tracks UI-rule field visibility and exposes per-field metadata accessors. */
export function useDynamicConfigFields({
  control,
  configSchema,
  configMeta,
  properties,
  requiredFields,
  defaultValues,
  currentValues,
}: UseDynamicConfigFieldsInput) {
  const visibleFieldSignature = useWatch({
    control,
    compute: (values) => {
      return [...getVisibleConfigFields(configSchema, values, configMeta)]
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
        configSchema,
        values: currentValues,
      });
    },
    [
      properties,
      requiredFields,
      defaultValues,
      configMeta,
      configSchema,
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

  return {
    visibleFieldNames,
    isFieldVisible,
    getFieldMeta,
    getFieldMetaForProperty,
  };
}
