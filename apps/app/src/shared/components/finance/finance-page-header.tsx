import type { ReactNode } from "react";

import { Typography } from "@perpix/ui/components/typography";

type FinancePageHeaderProps = {
  title: string;
  description: string;
  /** Right-hand extras such as the balance chip and the charge button. */
  children?: ReactNode;
};

/** Plain title row shared by the payments and wallet pages. */
export function FinancePageHeader({
  title,
  description,
  children,
}: FinancePageHeaderProps) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <Typography variant="title-2" render={<h2 />}>
          {title}
        </Typography>
        <Typography variant="subhead" tone="muted" className="max-w-prose">
          {description}
        </Typography>
      </div>
      {children ? (
        <div className="flex flex-wrap items-center gap-3">{children}</div>
      ) : null}
    </header>
  );
}
