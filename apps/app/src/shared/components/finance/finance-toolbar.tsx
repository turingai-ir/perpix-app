import { SearchIcon, XIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { cn } from "@/shared/lib/utils";

type FinanceFilter = { value: string; label: string };

type FinanceToolbarProps = {
  searchLabel: string;
  searchPlaceholder: string;
  searchValue: string;
  filtersLabel: string;
  filters: FinanceFilter[];
  activeFilter: string;
  resultLabel: string;
  clearLabel: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: string) => void;
  onClear: () => void;
};

export function FinanceToolbar({
  searchLabel,
  searchPlaceholder,
  searchValue,
  filtersLabel,
  filters,
  activeFilter,
  resultLabel,
  clearLabel,
  onSearchChange,
  onFilterChange,
  onClear,
}: FinanceToolbarProps) {
  const hasFilters = searchValue.length > 0 || activeFilter !== "all";

  return (
    <div className="grid grid-cols-1 gap-3 border-b border-border px-4 pb-4 sm:px-6 sm:pb-5 md:grid-cols-[minmax(16rem,1fr)_auto] md:items-center">
      <Input
        id="finance-history-search"
        type="search"
        value={searchValue}
        placeholder={searchPlaceholder}
        aria-label={searchLabel}
        startIcon={
          <SearchIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
        }
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <ScrollArea orientation="horizontal" className="min-w-0">
        <fieldset className="flex gap-2 p-0.5">
          <legend className="sr-only">{filtersLabel}</legend>
          {filters.map((filter) => (
            <Button
              key={filter.value}
              type="button"
              variant="ghost"
              aria-pressed={activeFilter === filter.value}
              className={cn(
                "flex-none border border-transparent",
                activeFilter === filter.value &&
                  "border-primary/25 bg-primary/12 text-primary",
              )}
              onClick={() => onFilterChange(filter.value)}
            >
              {filter.label}
            </Button>
          ))}
        </fieldset>
      </ScrollArea>
      <div
        className="flex min-h-9 items-center justify-between gap-3 text-footnote text-muted-foreground md:col-span-full"
        role="status"
      >
        <span>{resultLabel}</span>
        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            className="text-primary"
            onClick={onClear}
          >
            <XIcon aria-hidden="true" />
            {clearLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
