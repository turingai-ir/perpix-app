import * as React from "react";

import { Input } from "@perpix/ui/components/input";

type InputProps = React.ComponentProps<typeof Input>;

/** Password field: the kit Input already owns the reveal toggle, so this only fixes the type. */
const PasswordInput = React.forwardRef<HTMLInputElement, InputProps>(
  (props, ref) => <Input {...props} type="password" ref={ref} />,
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
