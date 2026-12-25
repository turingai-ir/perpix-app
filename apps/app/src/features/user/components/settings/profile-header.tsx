import type { FC } from "react";
import { BadgeCheckIcon } from "@animateicons/react/lucide";

import { Avatar } from "@perpix/ui/components/avatar";
import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

interface ProfileHeaderProps {
  user: {
    name: string | null;
    phone_number: string;
    is_verified: boolean;
  };
}

/** Compact identity summary: avatar, name, phone and verification state. */
export const ProfileHeader: FC<ProfileHeaderProps> = ({ user }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const displayName = user.name?.trim() || t("pages.profile.settings.unnamed");

  return (
    <Card className="flex-row items-center gap-4">
      <Avatar size="xl" name={displayName} className="plan-ring" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Typography variant="title-2" lineClamp={1} render={<p />}>
          {displayName}
        </Typography>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Typography
            variant="subhead"
            tone="muted"
            render={<p dir="ltr" className="text-start" />}
          >
            {user.phone_number}
          </Typography>
          {user.is_verified ? (
            <Badge
              variant="default"
              className="border border-success/25 bg-success/15 text-success"
            >
              <BadgeCheckIcon aria-hidden="true" className="size-4" />
              {t("pages.profile.settings.verified")}
            </Badge>
          ) : null}
        </div>
      </div>
    </Card>
  );
};
