import type { FC, ReactNode } from "react";

import { Typography } from "@perpix/ui/components/typography";

export const GalleryState: FC<{
  description: string;
  icon: ReactNode;
  title: string;
}> = ({ description, icon, title }) => (
  <div className="flex min-h-80 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-center text-muted-foreground">
    {icon}
    <div className="text-sm font-medium text-foreground">{title}</div>
    <Typography variant="subhead" tone="muted" className="max-w-md">
      {description}
    </Typography>
  </div>
);
