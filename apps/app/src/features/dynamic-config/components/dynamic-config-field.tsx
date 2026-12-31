import type { FC } from "react";

import { useAppTranslate } from "@/shared/hooks";
import type { DynamicConfigForm } from "../model/field-types";
import { DynamicConfigPropertyField } from "./fields/property-field";

export const DynamicPromptConfigField: FC<{
  disabled?: boolean;
  dynamicForm: DynamicConfigForm;
  fieldName: string;
  label?: string;
  hint?: string;
}> = ({ disabled, dynamicForm, fieldName, label, hint }) => {
  const { t } = useAppTranslate();
  const meta = dynamicForm.getFieldMeta(fieldName);
  if (!meta) return null;

  const optionLabels = Object.fromEntries(
    (meta.options ?? [])
      .filter((option) => option !== null)
      .map((option) => {
        const value = String(option);
        return [
          value,
          t(`common.dynamicConfig.optionLabels.${fieldName}.${value}`, {
            defaultValue: meta.optionLabels?.[value] ?? value,
          }),
        ];
      }),
  );

  return (
    <DynamicConfigPropertyField
      dynamicForm={dynamicForm}
      fieldName={fieldName}
      inputType={meta.inputType}
      hint={hint}
      label={
        label ??
        t(`common.dynamicConfig.fields.${fieldName}`, {
          defaultValue: meta.title ?? fieldName,
        })
      }
      optionLabels={optionLabels}
      options={meta.options}
      property={meta.property}
      disabled={disabled}
    />
  );
};
