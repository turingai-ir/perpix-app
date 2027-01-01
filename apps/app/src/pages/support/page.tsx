import type { FC } from "react";
import { SendIcon } from "@animateicons/react/lucide";

import { buttonVariants } from "@perpix/ui/components/button";
import { EmptyState } from "@perpix/ui/components/empty-state";
import { PageHeader } from "@perpix/ui/components/page-header";
import { supportLink } from "@/features/app-layout";
import { SupportChat } from "@/features/support";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

/** What stands where one would write while the chat is off. */
const Closed: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const other = supportLink(false);

  return (
    <EmptyState
      size="sm"
      title={t("pages.support.closed")}
      action={
        <a
          href={other.href}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "tinted", size: "sm" })}
        >
          {t(other.label)}
        </a>
      }
    />
  );
};

const SupportPage: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-5rem-env(safe-area-inset-bottom))] w-full max-w-3xl flex-col gap-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 md:px-6 lg:min-h-dvh lg:py-6">
      <PageHeader
        title={t("pages.support.title")}
        icon={<SendIcon />}
        // Never a place of the tab bar, so a phone always has the back button there.
        insetStart
      />
      <SupportChat closed={<Closed />} />
    </div>
  );
};

export default SupportPage;
