import type { FC } from "react";

import { DynamicConfigFileField } from "../file-upload/file-field";
import { clearElementMediaConflicts } from "../file-upload/media";
import {
  getNestedLabel,
  resolvePropertyInputType,
} from "../../model/field-schema";
import type { DynamicConfigPropertyFieldProps } from "../../model/field-types";
import { DynamicConfigArrayField } from "./array-field";
import { DynamicConfigObjectField } from "./object-field";
import { DynamicConfigPrimitiveField } from "./primitive-field";

export const DynamicConfigPropertyField: FC<
  DynamicConfigPropertyFieldProps
> = ({
  disabled,
  dynamicForm,
  fieldName,
  hint,
  inputType,
  label,
  optionLabels,
  options,
  property,
}) => {
  const resolvedInputType =
    inputType ?? resolvePropertyInputType(property, undefined);
  const renderNestedField = ({
    fieldName: nestedFieldName,
    property: nestedProperty,
  }: {
    fieldName: string;
    property: typeof property;
  }) => {
    const nestedMeta = dynamicForm.getFieldMetaForProperty(
      nestedFieldName,
      nestedProperty,
    );

    return (
      <DynamicConfigPropertyField
        dynamicForm={dynamicForm}
        fieldName={nestedFieldName}
        hint={nestedMeta.hint}
        inputType={nestedMeta.inputType}
        label={
          nestedMeta.title ?? getNestedLabel(nestedProperty, nestedFieldName)
        }
        optionLabels={nestedMeta.optionLabels}
        options={nestedMeta.options}
        property={nestedMeta.property}
        disabled={disabled}
      />
    );
  };

  if (resolvedInputType === "hidden" || resolvedInputType === "unknown") {
    return null;
  }

  if (resolvedInputType === "file" || resolvedInputType === "file-list") {
    return (
      <DynamicConfigFileField
        dynamicForm={dynamicForm}
        fieldName={fieldName}
        hint={hint}
        label={label}
        property={property}
        disabled={disabled}
        onValueChange={() => clearElementMediaConflicts(dynamicForm, fieldName)}
      />
    );
  }

  if (resolvedInputType === "array") {
    return (
      <DynamicConfigArrayField
        dynamicForm={dynamicForm}
        fieldName={fieldName}
        hint={hint}
        label={label}
        property={property}
        disabled={disabled}
        renderField={renderNestedField}
      />
    );
  }

  if (resolvedInputType === "object") {
    return (
      <DynamicConfigObjectField
        fieldName={fieldName}
        label={label}
        property={property}
        renderField={renderNestedField}
      />
    );
  }

  return (
    <DynamicConfigPrimitiveField
      dynamicForm={dynamicForm}
      fieldName={fieldName}
      hint={hint}
      inputType={resolvedInputType}
      label={label}
      optionLabels={optionLabels}
      options={options}
      property={property}
      disabled={disabled}
    />
  );
};
