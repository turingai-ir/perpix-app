import { useId, type FC, type ReactNode } from "react";

import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/** Titled card used by every block on the settings page; exposed as a labelled region. */
export const SettingsSection: FC<SettingsSectionProps> = ({
  title,
  description,
  children,
  className,
}) => {
  const titleId = useId();

  return (
    <Card
      render={<section aria-labelledby={titleId} />}
      padding="lg"
      className={className}
    >
      <header className="flex flex-col gap-1">
        <Typography variant="title-3" render={<h2 id={titleId} />}>
          {title}
        </Typography>
        {description ? (
          <Typography variant="subhead" tone="muted">
            {description}
          </Typography>
        ) : null}
      </header>
      {children}
    </Card>
  );
};
