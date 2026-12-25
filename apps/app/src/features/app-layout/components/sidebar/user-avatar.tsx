import { UserRoundIcon } from "@animateicons/react/lucide";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@perpix/ui/components/avatar";

function AppLayoutSidebarUserAvatar() {
  return (
    <Avatar className="h-8 w-8 rounded-lg plan-ring">
      <AvatarImage />
      <AvatarFallback className="rounded-lg">
        <UserRoundIcon />
      </AvatarFallback>
    </Avatar>
  );
}

export default AppLayoutSidebarUserAvatar;
