import type { FC } from "react";
import { ChevronRightIcon, CrownIcon } from "@animateicons/react/lucide";
import { Link } from "react-router";

import { Badge } from "@perpix/ui/components/badge";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { useSidebarUserProfile } from "../../hooks/use-sidebar-user-profile";
import AppLayoutSidebarUserAvatar from "../sidebar/user-avatar";

/** Who is signed in and on which plan; the whole row leads to the account. */
export const AccountRow: FC = () => {
  const { t, isPlanLoading, planName, hasPaidPlan } = useSidebarUserProfile();

  return (
    <Link
      to={APP_ROUTES_KEY.profile.root.path}
      viewTransition
      className="flex min-h-touch-lg min-w-0 flex-1 pressable items-center gap-3 rounded-control text-foreground no-underline focus-ring"
    >
      <AppLayoutSidebarUserAvatar />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="flex max-w-full items-center gap-1 text-headline font-semibold whitespace-nowrap">
          <span className="truncate">
            {t("pages.app.layout.sidebar.user.account")}
          </span>
          <ChevronRightIcon
            aria-hidden
            className="flex-none text-muted-foreground rtl:rotate-180 [&_svg]:size-4"
          />
        </span>
        {isPlanLoading ? (
          <Skeleton className="h-5 w-24 rounded-full" />
        ) : (
          <Badge
            variant={hasPaidPlan ? "plan" : "subtle"}
            size="sm"
            className="max-w-full min-w-0 shrink"
          >
            {hasPaidPlan ? <CrownIcon aria-hidden /> : null}
            <span className="truncate">{planName}</span>
          </Badge>
        )}
      </span>
    </Link>
  );
};
