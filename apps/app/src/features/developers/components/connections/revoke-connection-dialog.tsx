import type { FC } from "react";

import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

export const RevokeConnectionDialog: FC<{
  name: string;
  isRevoking: boolean;
  onConfirm: () => void;
  onClose: () => void;
}> = ({ name, isRevoking, onConfirm, onClose }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);

  return (
    <Dialog open onOpenChange={(open) => !open && !isRevoking && onClose()}>
      <DialogContent
        closeLabel={isRevoking ? undefined : t("pages.profile.apiKeys.close")}
      >
        <DialogHeader>
          <DialogTitle>
            {t("pages.profile.apiKeys.revokeTitle", { name })}
          </DialogTitle>
          <DialogDescription>
            {t("pages.profile.apiKeys.revokeHint")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" disabled={isRevoking} onClick={onClose}>
            {t("pages.profile.apiKeys.cancel")}
          </Button>
          <Button
            variant="destructive"
            loading={isRevoking}
            loadingText={t("pages.profile.apiKeys.revoking")}
            disabled={isRevoking}
            onClick={onConfirm}
          >
            {t("pages.profile.apiKeys.revoke")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
