"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import {
  Controller,
  FormProvider,
  useFormContext,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@perpix/ui/components/field";

const Form = FormProvider;

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
};

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue,
);

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
};

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();

  const fieldState = getFieldState(fieldContext.name, formState);

  if (!fieldContext) {
    throw new Error("useFormField should be used within <FormField>");
  }

  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
};

type FormItemContextValue = {
  id: string;
};

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue,
);

function FormItem(props: React.ComponentProps<typeof Field>) {
  const id = React.useId();
  const { name } = React.useContext(FormFieldContext);
  const { getFieldState, formState } = useFormContext();

  return (
    <FormItemContext.Provider value={{ id }}>
      <Field invalid={getFieldState(name, formState).invalid} {...props} />
    </FormItemContext.Provider>
  );
}

function FormLabel(props: React.ComponentProps<typeof FieldLabel>) {
  const { formItemId } = useFormField();
  return <FieldLabel htmlFor={formItemId} {...props} />;
}

function FormControl({
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  children: React.ReactElement;
}) {
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();

  return useRender({
    render: children,
    props: {
      id: formItemId,
      "aria-describedby": error
        ? `${formDescriptionId} ${formMessageId}`
        : `${formDescriptionId}`,
      "aria-invalid": !!error,
      ...props,
    },
  });
}

function FormDescription(props: React.ComponentProps<typeof FieldDescription>) {
  const { formDescriptionId } = useFormField();
  return <FieldDescription id={formDescriptionId} {...props} />;
}

function FormMessage({
  children,
  ...props
}: React.ComponentProps<typeof FieldError>) {
  const { error, formMessageId } = useFormField();
  return (
    <FieldError id={formMessageId} {...props}>
      {error ? String(error.message ?? "") : children}
    </FieldError>
  );
}

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
};
