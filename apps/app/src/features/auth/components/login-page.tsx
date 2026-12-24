import { useState, type FC } from "react";

import { useKeyboardViewport } from "@/shared/hooks/use-keyboard-viewport";

import { AuthFlow } from "./auth-flow";
import LoginShell from "./login-shell";

export const LoginPage: FC = () => {
  // Keeps `data-keyboard` on <html>: the shell leaves only the form while someone types.
  useKeyboardViewport();
  const [celebrating, setCelebrating] = useState(false);
  const onAuthenticated = async () => {
    setCelebrating(true);
    await new Promise<void>((resolve) => window.setTimeout(resolve, 600));
  };

  return (
    <LoginShell celebrating={celebrating}>
      <AuthFlow onAuthenticated={onAuthenticated} />
    </LoginShell>
  );
};

export default LoginPage;
