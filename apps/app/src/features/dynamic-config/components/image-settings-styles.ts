/* Shared Tailwind class strings for the image settings panel. */

export const SETTINGS_BORDER_CLASS =
  "border-[color-mix(in_srgb,var(--foreground)_13%,var(--border))] contrast-more:border-foreground";

/** Card surface used by the basic section and the professional disclosure. */
export const SETTINGS_CARD_CLASS =
  "rounded-card border border-border bg-card/80 p-3 shadow-raised md:p-4 contrast-more:border-foreground";

export const SETTINGS_FIELD_CLASS = [
  "group/field relative rounded-card border border-border p-4",
  "bg-background/80",
  "shadow-raised transition-[border-color,background-color,box-shadow] duration-200 motion-reduce:transition-none",
  "hover-capable:hover:border-foreground/24",
  "focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15",
  "data-[changed=true]:border-primary/45 data-[changed=true]:bg-primary/5",
  "data-[invalid=true]:border-destructive/65 data-[invalid=true]:ring-2 data-[invalid=true]:ring-destructive/15",
  "contrast-more:border-foreground",
  "[&_[data-slot=form-label]]:leading-loose [&_[data-slot=form-label]]:font-medium [&_[data-slot=form-label]]:whitespace-normal [&_[data-slot=form-label]]:text-foreground",
  "[&_[data-slot=form-description]]:mt-2 [&_[data-slot=form-description]]:text-footnote [&_[data-slot=form-description]]:leading-loose [&_[data-slot=form-description]]:text-muted-foreground",
  "[&_input]:min-h-touch [&_input]:rounded-control [&_input]:border-border [&_input]:bg-background max-md:[&_input]:text-base",
  "[&_textarea]:min-h-touch [&_textarea]:rounded-control [&_textarea]:border-border [&_textarea]:bg-background [&_textarea]:text-sm [&_textarea]:leading-loose max-md:[&_textarea]:text-base",
  "[&_[data-slot=select-trigger]]:min-h-touch [&_[data-slot=select-trigger]]:rounded-control [&_[data-slot=select-trigger]]:border-border [&_[data-slot=select-trigger]]:bg-background max-md:[&_[data-slot=select-trigger]]:text-base",
  "[&_input[type=number]]:text-start [&_input[type=number]]:tabular-nums [&_input[type=number]]:[direction:ltr]",
  "[&_[data-slot=checkbox]]:flex-none [&_[data-slot=form-item]>div:has(>[data-slot=checkbox])]:min-h-12 [&_[data-slot=form-item]>div:has(>[data-slot=checkbox])]:gap-3",
].join(" ");
