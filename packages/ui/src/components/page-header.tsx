import type { ComponentProps, ReactNode } from "react";
import { IconWell } from "@perpix/ui/components/icon-well";
import { Typography } from "@perpix/ui/components/typography";
import type { Hue } from "@perpix/ui/lib/hue";
import { cn } from "@perpix/ui/lib/utils";

type PageHeaderProps = Omit<ComponentProps<"header">, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** The part of the product this page belongs to. */
  hue?: Hue;
  /** What can be done on the whole page; one primary action at most. */
  actions?: ReactNode;
  /** On a phone, leaves room at the start for the floating back button of the shell. */
  insetStart?: boolean;
};

/** The top of a page: its one `h1`, what it is for and what can be done here. The same on every page. */
function PageHeader({
  className,
  title,
  description,
  icon,
  hue,
  actions,
  insetStart = false,
  ...props
}: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn(
        "flex min-w-0 flex-wrap items-center justify-between gap-x-block gap-y-group",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "flex min-h-touch min-w-0 items-center gap-3",
          insetStart && "max-lg:ps-14",
        )}
      >
        {icon ? <IconWell hue={hue}>{icon}</IconWell> : null}
        <div className="min-w-0">
          <Typography
            variant="title-2"
            className="wrap-anywhere lg:text-title-1"
            render={<h1 data-slot="page-header-title" />}
          >
            {title}
          </Typography>
          {description ? (
            <Typography variant="subhead" tone="muted" className="max-w-prose">
              {description}
            </Typography>
          ) : null}
        </div>
      </div>
      {actions ? (
        <div
          data-slot="page-header-actions"
          className="flex flex-wrap items-center gap-group"
        >
          {actions}
        </div>
      ) : null}
    </header>
  );
}

export { PageHeader, type PageHeaderProps };
