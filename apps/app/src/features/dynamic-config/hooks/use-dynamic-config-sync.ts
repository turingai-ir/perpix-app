import { useEffect, useRef } from "react";
import type { UseFormReturn } from "react-hook-form";

import { getConditionalProperty } from "../model/form-schema";
import type {
  DynamicConfigValues,
  JsonConfigSchema,
} from "../model/form-types";

type ConfigForm = UseFormReturn<DynamicConfigValues>;

/** When a condition narrows a field's options past its value, moves the value to the default or the first option. */
export function useKeepEnumValuesAllowed(
  form: ConfigForm,
  schema: JsonConfigSchema,
  currentValues: DynamicConfigValues,
) {
  useEffect(() => {
    for (const fieldName of Object.keys(schema.properties)) {
      const property = getConditionalProperty(schema, fieldName, currentValues);
      const options = property?.enum;
      const currentValue = currentValues[fieldName];

      const isCurrentValueAllowed = options?.some((option) =>
        Object.is(option, currentValue),
      );

      if (!options || currentValue === undefined || isCurrentValueAllowed) {
        continue;
      }

      const nextValue =
        property.default !== undefined &&
        options.some((option) => Object.is(option, property.default))
          ? property.default
          : options[0];

      if (nextValue !== undefined) {
        form.setValue(fieldName, nextValue, { shouldValidate: true });
      }
    }
  }, [currentValues, form, schema]);
}

/**
 * What one field needs often depends on another: a picture is only required while the mode starts from one. React Hook
 * Form checks just the field that changed, so an error on another field would stay after its reason is gone. Every
 * change therefore checks the fields that have an error again. It never adds an error to a field without one, and
 * leaves what the server said until the field itself changes.
 */
export function useRecheckErrors(form: ConfigForm) {
  useEffect(() => {
    const subscription = form.watch((values, { name: changed }) => {
      const outdated = Object.keys(values).filter((name) => {
        const { error } = form.getFieldState(name);
        return error && (error.type !== "server" || name === changed);
      });
      if (outdated.length) void form.trigger(outdated);
    });
    return () => subscription.unsubscribe();
  }, [form]);
}

interface ResetOnSchemaChangeInput {
  form: ConfigForm;
  schemaKey: string | number;
  enabled: boolean;
  defaultValues: DynamicConfigValues;
  preserveFields: readonly string[];
  schemaProperties: JsonConfigSchema["properties"];
}

/** Resets the form to the new schema's defaults when the schema changes, keeping the fields asked to be kept. */
export function useResetOnSchemaChange({
  form,
  schemaKey,
  enabled,
  defaultValues,
  preserveFields,
  schemaProperties,
}: ResetOnSchemaChangeInput) {
  const previousKeyRef = useRef(schemaKey);

  useEffect(() => {
    if (!enabled || previousKeyRef.current === schemaKey) return;
    previousKeyRef.current = schemaKey;
    const currentFormValues = form.getValues();
    const preservedValues = Object.fromEntries(
      preserveFields.flatMap((fieldName) =>
        fieldName in schemaProperties &&
        currentFormValues[fieldName] !== undefined
          ? [[fieldName, currentFormValues[fieldName]]]
          : [],
      ),
    );
    form.reset({ ...defaultValues, ...preservedValues });
  }, [
    schemaKey,
    enabled,
    form,
    defaultValues,
    preserveFields,
    schemaProperties,
  ]);
}
