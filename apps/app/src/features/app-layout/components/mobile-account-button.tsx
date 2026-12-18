import type { FC } from "react";
import { useAtom } from "jotai";
import { MenuIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { appLayoutAtom } from "../model/app-layout-state";

/** Phone-only floating trigger to open the account, history, and settings sheet. */
export const MobileAccountButton: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [appLayoutState, setAppLayoutState] = useAtom(appLayoutAtom);

  return (
    <Button
      type="button"
      variant="glass"
      size="icon-sm"
      shape="pill"
      aria-label={t("pages.app.layout.sidebar.toggle.menu")}
      aria-expanded={appLayoutState.isSidebarOpen}
      onClick={() =>
        setAppLayoutState((current) => ({
          ...current,
          isSidebarOpen: !current.isSidebarOpen,
        }))
      }
      className="fixed end-3 top-[max(0.75rem,env(safe-area-inset-top))] z-30 lg:hidden"
    >
      <MenuIcon className="size-4" aria-hidden />
    </Button>
  );
};
