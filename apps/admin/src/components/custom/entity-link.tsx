import { Link, generatePath } from "react-router";
import {
  ArrowUpLeftIcon,
  FilterIcon,
  UserIcon,
  XIcon,
} from "@animateicons/react/lucide";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { APP_ROUTES_KEY } from "@/router/routes";
import { cn } from "@/lib/utils";

interface EntityLinkProps {
  to: string;
  label: string;
  title?: string;
  mono?: boolean;
  className?: string;
}

/** Compact clickable link to an entity detail or pre-filtered list page. */
export function EntityLink({
  to,
  label,
  title,
  mono = false,
  className,
}: EntityLinkProps) {
  return (
    <Link
      to={to}
      title={title ?? label}
      {...iconAnimationProps()}
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline",
        mono && "font-mono",
        className,
      )}
    >
      <span className="truncate">{label}</span>
      <ArrowUpLeftIcon className="size-3 shrink-0 opacity-75" />
    </Link>
  );
}

interface UserLinkProps {
  userUuid: string;
  label?: string;
  className?: string;
}

/** Direct link to a user's detail page from any table or detail card. */
export function UserLink({ userUuid, label, className }: UserLinkProps) {
  const shortUuid = `${userUuid.slice(0, 8)}…`;
  return (
    <Link
      to={generatePath(APP_ROUTES_KEY.users.detail.path, { userUuid })}
      title={userUuid}
      {...iconAnimationProps()}
      className={cn(
        "inline-flex items-center gap-1 rounded-md bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-primary/10 hover:text-primary",
        !label && "font-mono",
        className,
      )}
    >
      <UserIcon className="size-3 shrink-0 text-muted-foreground" />
      <span className="truncate">{label || shortUuid}</span>
    </Link>
  );
}

interface ActiveEntityFilterBannerProps {
  entityLabel: string;
  value: string;
  detailHref?: string;
  onClear: () => void;
}

/** Banner shown when a list page is pre-filtered by a linked entity (e.g. ?user_uuid=...). */
export function ActiveEntityFilterBanner({
  entityLabel,
  value,
  detailHref,
  onClear,
}: ActiveEntityFilterBannerProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <FilterIcon className="size-3.5 text-primary" />
        <span className="text-muted-foreground">
          فیلتر فعال بر اساس {entityLabel}:
        </span>
        <code
          dir="ltr"
          className="max-w-full min-w-0 rounded bg-card px-1.5 py-0.5 font-mono text-caption font-semibold break-all text-foreground"
        >
          {value}
        </code>
        {detailHref && (
          <EntityLink to={detailHref} label={`مشاهده ${entityLabel}`} />
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onClear}
        className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
      >
        <XIcon className="size-3.5" />
        حذف فیلتر
      </Button>
    </div>
  );
}

interface DateRangeFilterProps {
  from?: string;
  to?: string;
  onFromChange: (iso?: string) => void;
  onToChange: (iso?: string) => void;
}

const toDateInputValue = (iso?: string) => (iso ? iso.slice(0, 10) : "");

/** Compact Gregorian date range inputs wired to ISO created_from / created_to params. */
export function DateRangeFilter({
  from,
  to,
  onFromChange,
  onToChange,
}: DateRangeFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex w-full items-center gap-1.5 sm:w-auto">
        <span className="shrink-0 text-caption text-muted-foreground">از:</span>
        <Input
          type="date"
          dir="ltr"
          value={toDateInputValue(from)}
          onChange={(e) =>
            onFromChange(
              e.target.value ? `${e.target.value}T00:00:00Z` : undefined,
            )
          }
          aria-label="از تاریخ"
          className="h-9 min-w-0 flex-1 text-xs pointer-coarse:h-10 pointer-coarse:text-base sm:w-40 sm:flex-none"
        />
      </div>
      <div className="flex w-full items-center gap-1.5 sm:w-auto">
        <span className="shrink-0 text-caption text-muted-foreground">تا:</span>
        <Input
          type="date"
          dir="ltr"
          value={toDateInputValue(to)}
          onChange={(e) =>
            onToChange(
              e.target.value ? `${e.target.value}T23:59:59Z` : undefined,
            )
          }
          aria-label="تا تاریخ"
          className="h-9 min-w-0 flex-1 text-xs pointer-coarse:h-10 pointer-coarse:text-base sm:w-40 sm:flex-none"
        />
      </div>
    </div>
  );
}
