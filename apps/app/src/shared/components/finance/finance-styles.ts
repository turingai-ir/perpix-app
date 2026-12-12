/* Class strings shared by the payments and wallet pages (kit tokens only). */

export const FINANCE_PAGE_CLASS = "flex flex-col gap-5 pb-6";

export const FINANCE_ARCHIVE_CLASS =
  "glass-flat flex flex-col overflow-hidden rounded-card";
export const FINANCE_ARCHIVE_HEADING_CLASS =
  "flex items-start justify-between gap-4 p-4 sm:px-6 [&_h2]:text-title-3 [&_h2]:font-semibold [&_p]:mt-1 [&_p]:max-w-prose [&_p]:text-footnote [&_p]:text-muted-foreground";

export const FINANCE_TABLE_SHELL_CLASS = "hidden lg:block";
export const FINANCE_TABLE_CLASS =
  "w-full text-footnote [&_td]:border-t [&_td]:border-border [&_td]:p-4 [&_td]:align-middle [&_th]:bg-muted/50 [&_th]:px-4 [&_th]:py-3 [&_th]:text-start [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-muted-foreground [&_tbody_tr]:transition-colors [&_tbody_tr]:duration-(--duration-press) hover-capable:[&_tbody_tr:hover]:bg-muted/40 motion-reduce:[&_tbody_tr]:transition-none";
export const FINANCE_TABLE_ID_CLASS =
  "block max-w-40 overflow-hidden font-mono text-caption text-ellipsis whitespace-nowrap [direction:ltr]";

export const FINANCE_LIST_CLASS =
  "m-0 grid list-none grid-cols-1 gap-3 p-4 lg:hidden";
export const FINANCE_RECORD_CLASS =
  "min-w-0 rounded-control bg-muted/50 p-4 contrast-more:outline-2";
export const FINANCE_RECORD_ROW_CLASS =
  "flex flex-wrap items-center justify-between gap-3";
export const FINANCE_RECORD_AMOUNT_CLASS =
  "min-w-0 text-title-3 font-semibold wrap-anywhere tabular-nums";
export const FINANCE_RECORD_META_CLASS = `${FINANCE_RECORD_ROW_CLASS} mt-4 text-footnote text-muted-foreground`;
export const FINANCE_RECORD_FOOTER_CLASS =
  "mt-4 flex items-center justify-between gap-3 border-t border-border pt-3";
export const FINANCE_RECORD_ID_CLASS =
  "min-w-0 truncate font-mono text-caption [direction:ltr]";

export const FINANCE_STATUS_TONE_CLASS = {
  positive: "bg-success/13 text-success",
  pending: "bg-warning/14 text-warning",
  negative: "bg-destructive/12 text-destructive",
  review: "bg-review/13 text-review",
} as const;
