import type { FC, ReactElement } from "react";
import {
  useFormContext,
  type ControllerRenderProps,
  type FieldValues,
} from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Typography } from "@perpix/ui/components/typography";

interface AuthFieldProps {
  name: string;
  label: string;
  hint?: string;
  children: (field: ControllerRenderProps<FieldValues, string>) => ReactElement;
}

export const AuthField: FC<AuthFieldProps> = ({
  name,
  label,
  hint,
  children,
}) => {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>{children(field)}</FormControl>
          {fieldState.error ? <FormMessage /> : null}
          {!fieldState.error && hint ? (
            <Typography variant="subhead" tone="muted">
              {hint}
            </Typography>
          ) : null}
        </FormItem>
      )}
    />
  );
};
