import type { ReactNode } from "react";
import {
  useController,
  type ControllerFieldState,
  type ControllerRenderProps,
} from "react-hook-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@perpix/ui/components/field";
import type { DynamicConfigForm } from "../../model/field-types";

/** What every control of the form shares: its label, its hint, its error and its place in the form's state. */
export function ConfigField({
  dynamicForm,
  fieldName,
  label,
  hint,
  labelSide = "top",
  children,
}: {
  dynamicForm: DynamicConfigForm;
  fieldName: string;
  label: string;
  hint?: string;
  /** `end` puts the label next to a small control such as a switch; `none` leaves naming to the control. */
  labelSide?: "top" | "end" | "none";
  children: (
    field: ControllerRenderProps,
    state: ControllerFieldState,
  ) => ReactNode;
}) {
  const { field, fieldState } = useController({
    control: dynamicForm.control,
    name: fieldName,
  });
  const control = children(field, fieldState);
  return (
    <Field invalid={fieldState.invalid}>
      {labelSide === "top" ? <FieldLabel>{label}</FieldLabel> : null}
      {labelSide === "end" ? (
        <div className="flex min-h-touch items-center justify-between gap-block">
          <FieldLabel className="flex-1">{label}</FieldLabel>
          {control}
        </div>
      ) : (
        control
      )}
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      <FieldError>{fieldState.error?.message}</FieldError>
    </Field>
  );
}
