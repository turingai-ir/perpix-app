import type { ComponentProps } from "react";

import { Input } from "@perpix/ui/components/input";

type InputProps = ComponentProps<typeof Input>;

/** Password field: the kit Input already owns the reveal toggle, so this only fixes the type. */
function PasswordInput(props: InputProps) {
  return <Input {...props} type="password" />;
}

export { PasswordInput };
