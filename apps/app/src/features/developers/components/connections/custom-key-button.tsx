import { type FC, useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useApiKeys } from "../../hooks/use-api-keys";
import { CustomKeyDialog } from "./custom-key-dialog";

export const CustomKeyButton: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const keys = useApiKeys();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="self-start"
        onClick={() => setOpen(true)}
      >
        {t("pages.developers.connect.otherScopes")}
      </Button>
      {open && (
        <CustomKeyDialog
          isCreating={keys.isCreating}
          createKey={keys.createKey}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};
