import type { FC } from "react";
import { Link } from "react-router";

import { type ButtonProps, buttonVariants } from "@perpix/ui/components/button";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMemberPath } from "../../hooks/use-member-path";

/** The page's one call to action: get a key, or open the panel for someone already signed in. */
export const MemberLink: FC<Pick<ButtonProps, "size">> = ({ size }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { isMember, memberPath } = useMemberPath();
  const { developers } = APP_ROUTES_KEY;
  return (
    <Link
      to={isMember ? developers.path : memberPath(developers.connect.root.path)}
      className={buttonVariants({ variant: "brand", size })}
    >
      {isMember
        ? t("pages.developers.public.openDashboard")
        : t("pages.developers.public.primaryCta")}
    </Link>
  );
};
