import { useEffect, useRef, useState, type FC } from "react";
import { CheckIcon, CopyIcon } from "@animateicons/react/lucide";

import { Button, type ButtonProps } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface CopyButtonProps extends Omit<ButtonProps, "onClick"> {
  value: string;
  label: string;
  copiedLabel: string;
  toastMessage?: string;
  onCopied?: () => void;
}

export const CopyButton: FC<CopyButtonProps> = ({
  value,
  label,
  copiedLabel,
  toastMessage,
  onCopied,
  variant = "glass",
  size = "sm",
  ...props
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied?.();
      if (toastMessage) toast.success(toastMessage);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error(t("pages.profile.apiKeys.copyFailed"));
    }
  };

  return (
    <>
      <Button
        type="button"
        variant={copied ? "success" : variant}
        size={size}
        onClick={() => void handleCopy()}
        {...props}
      >
        {copied ? (
          <CheckIcon aria-hidden="true" className="size-4" />
        ) : (
          <CopyIcon aria-hidden="true" className="size-4" />
        )}
        <span>{copied ? copiedLabel : label}</span>
      </Button>
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </>
  );
};
