import type { FC } from "react";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Textarea } from "@perpix/ui/components/textarea";

import type { DynamicConfigForm } from "../../../model/field-types";
import type { FieldLayoutClasses } from "./field-layout";

export const DynamicConfigTextareaField: FC<{
  classes: FieldLayoutClasses;
  disabled?: boolean;
  dynamicForm: DynamicConfigForm;
  fieldName: string;
  hint?: string;
  label: string;
}> = ({ classes, disabled, dynamicForm, fieldName, hint, label }) => (
  <FormField
    control={dynamicForm.control}
    name={fieldName}
    render={({ field, fieldState }) => (
      <FormItem className={classes.item}>
        <FormLabel className={classes.label}>{label}</FormLabel>
        <FormControl>
          <Textarea
            name={field.name}
            value={String(field.value ?? "")}
            onBlur={field.onBlur}
            onChange={field.onChange}
            ref={field.ref}
            disabled={disabled}
            aria-invalid={fieldState.invalid}
            placeholder={label}
            className="min-h-20"
          />
        </FormControl>
        {hint ? (
          <FormDescription className={classes.hint}>{hint}</FormDescription>
        ) : null}
        <FormMessage />
      </FormItem>
    )}
  />
);
