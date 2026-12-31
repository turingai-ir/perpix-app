import { type FC, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { CopyButton } from "../copy-button";

interface KeySecretDialogProps {
  secret: string;
  onClose: () => void;
}

/** Displays a newly created API key once, guarding against accidental dismissal before it is copied. */
export const KeySecretDialog: FC<KeySecretDialogProps> = ({
  secret,
  onClose,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [hasCopied, setHasCopied] = useState(false);
  const [confirmingClose, setConfirmingClose] = useState(false);

  useEffect(() => {
    if (hasCopied) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasCopied]);

  const handleDoneClick = () => {
    if (!hasCopied && !confirmingClose) {
      setConfirmingClose(true);
      return;
    }
    onClose();
  };

  return (
    <Dialog open onOpenChange={() => undefined}>
      <DialogContent size="lg" variant="flat" className="gap-4 sm:p-6">
        <DialogHeader className="border-b border-border/60 pb-3 text-start">
          <DialogTitle>{t("pages.profile.apiKeys.createdTitle")}</DialogTitle>
          <DialogDescription className="text-footnote">
            {t("pages.profile.apiKeys.createdHint")}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="flex flex-col gap-4 py-1 text-start">
            <code
              dir="ltr"
              onCopy={() => setHasCopied(true)}
              className="block rounded-control border border-border/60 bg-muted p-3 text-start text-footnote break-all select-all"
            >
              {secret}
            </code>
            {confirmingClose && !hasCopied && (
              <Alert variant="warning" surface="solid">
                <AlertDescription>
                  {t("pages.profile.apiKeys.confirmCloseWithoutCopy")}
                </AlertDescription>
              </Alert>
            )}
          </div>
        </DialogBody>
        <DialogFooter className="flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:*:w-auto">
          {confirmingClose && !hasCopied ? (
            <>
              <Button
                variant="outline"
                onClick={() => setConfirmingClose(false)}
              >
                {t("pages.profile.apiKeys.keepOpen")}
              </Button>
              <Button variant="destructive" onClick={onClose}>
                {t("pages.profile.apiKeys.confirmCloseAction")}
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={handleDoneClick}>
              {t("pages.profile.apiKeys.done")}
            </Button>
          )}
          <CopyButton
            value={secret}
            label={t("pages.profile.apiKeys.copy")}
            copiedLabel={t("pages.profile.apiKeys.copied")}
            toastMessage={t("pages.profile.apiKeys.copiedToast")}
            variant="tinted"
            size="default"
            onCopied={() => {
              setHasCopied(true);
              setConfirmingClose(false);
            }}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
