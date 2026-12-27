import { Input } from "@perpix/ui/components/input";
import type { FC } from "react";

import { AuthField } from "./auth-field";

interface NewPasswordFieldsProps {
  passwordName: string;
  passwordLabel: string;
  confirmLabel: string;
  hint: string;
}

export const NewPasswordFields: FC<NewPasswordFieldsProps> = ({
  passwordName,
  passwordLabel,
  confirmLabel,
  hint,
}) => (
  <>
    <AuthField name={passwordName} label={passwordLabel} hint={hint}>
      {(field) => (
        <Input
          type="password"
          dir="ltr"
          autoComplete="new-password"
          {...field}
        />
      )}
    </AuthField>
    <AuthField name="confirm_password" label={confirmLabel}>
      {(field) => (
        <Input
          type="password"
          dir="ltr"
          autoComplete="new-password"
          {...field}
        />
      )}
    </AuthField>
  </>
);
