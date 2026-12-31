import { useScrollEdgeFade } from "@perpix/ui/hooks/use-scroll-edge-fade";
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
} from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "@perpix/ui/components/button";
import { Checkbox } from "@perpix/ui/components/checkbox";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

type TableDensity = "compact" | "default" | "comfortable";
type TableAlign = "start" | "center" | "end";
type TableSortDirection = "asc" | "desc" | null;
type TableStickyColumn = "start" | "end";

const TableContext = createContext<{ density: TableDensity }>({
  density: "default",
});

const tableVariants = cva(
  // `overflow-hidden` keeps the scrolling content inside the rounded corners; the scroller is a child.
  "relative w-full overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "rounded-card bg-card shadow-raised forced-colors:border forced-colors:border-[ButtonText]",
        plain: "bg-transparent",
        glass:
          "rounded-card border glass-flat border-glass-edge-light forced-colors:border-[ButtonText]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const HEAD_DENSITY_CLASSES: Record<TableDensity, string> = {
  compact: "h-9 px-3 text-caption",
  default: "h-10 px-4 text-footnote",
  comfortable: "h-12 px-5 text-footnote",
};

const CELL_DENSITY_CLASSES: Record<TableDensity, string> = {
  compact: "px-3 py-2 text-footnote",
  default: "px-4 py-3 text-body",
  comfortable: "px-5 py-4 text-body",
};

const ALIGN_CLASSES: Record<TableAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

const STICKY_CELL_CLASSES: Record<TableStickyColumn, string> = {
  start: "sticky start-0 z-10 bg-card",
  end: "sticky end-0 z-10 bg-card",
};

type TableProps = ComponentProps<"table"> &
  VariantProps<typeof tableVariants> & {
    /** Cell padding density across table headers and cells. */
    density?: TableDensity;
    /** Adds subtle alternating background tint to body rows. */
    striped?: boolean;
    /** Pins the table header to the top when containerClassName constrains height. */
    stickyHeader?: boolean;
    /** Marks the table as busy for screen readers. */
    loading?: boolean;
    /** Optional classes applied to the outer horizontal scroll container. */
    containerClassName?: string;
  };

const ROW_CONTROLS =
  "a, button, input, select, textarea, label, [role=button], [role=checkbox], [role=switch], [role=menuitem]";

function Table({
  className,
  containerClassName,
  variant = "default",
  density = "default",
  striped = false,
  stickyHeader = false,
  loading = false,
  "aria-busy": ariaBusy,
  ...props
}: TableProps) {
  const resolvedVariant = variant ?? "default";
  const resolvedDensity = density ?? "default";
  const {
    ref: setScroller,
    style: fadeStyle,
    scrollable,
  } = useScrollEdgeFade<HTMLDivElement>();

  return (
    <TableContext.Provider value={{ density: resolvedDensity }}>
      {/* The surface and its shadow stay out here: the edge fade is a mask and would dissolve them. */}
      <div
        data-slot="table-surface"
        data-variant={resolvedVariant}
        className={tableVariants({ variant: resolvedVariant })}
      >
        <div
          ref={setScroller}
          style={fadeStyle}
          data-slot="table-container"
          data-variant={resolvedVariant}
          data-density={resolvedDensity}
          // A table wider than its place must be scrollable from the keyboard too.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={scrollable ? 0 : undefined}
          className={cn(
            "w-full overflow-x-auto overscroll-x-contain focus-ring",
            containerClassName,
          )}
        >
          <table
            data-slot="table"
            data-variant={resolvedVariant}
            data-density={resolvedDensity}
            data-striped={striped ? "" : undefined}
            data-sticky-header={stickyHeader ? "" : undefined}
            data-loading={loading ? "" : undefined}
            aria-busy={ariaBusy ?? (loading ? true : undefined)}
            className={cn(
              "group/table w-full caption-bottom border-collapse text-start text-body text-foreground",
              className,
            )}
            {...props}
          />
        </div>
      </div>
    </TableContext.Provider>
  );
}

function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "bg-muted/40 text-muted-foreground group-data-[sticky-header]/table:sticky group-data-[sticky-header]/table:top-0 group-data-[sticky-header]/table:z-20 group-data-[sticky-header]/table:bg-card forced-colors:border-b forced-colors:border-[ButtonText]",
        className,
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        "group-data-[striped]/table:[&_tr:nth-child(even)]:bg-muted/25",
        className,
      )}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/30 font-medium forced-colors:border-t forced-colors:border-[ButtonText]",
        className,
      )}
      {...props}
    />
  );
}

type TableRowProps = ComponentProps<"tr"> & {
  /** Marks the row as selected with highlighted background and aria-selected. */
  selected?: boolean;
  /** Adds hover/press feedback and keyboard Enter/Space activation for clickable rows. */
  interactive?: boolean;
  /** Disables row interaction and dims row content. */
  disabled?: boolean;
};

function TableRow({
  className,
  selected = false,
  interactive = false,
  disabled = false,
  tabIndex,
  onClick,
  onKeyDown,
  "aria-selected": ariaSelected,
  "aria-disabled": ariaDisabled,
  ...props
}: TableRowProps) {
  const isFocusableInteractive = interactive && !disabled;

  const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    onKeyDown?.(event);
    if (
      event.defaultPrevented ||
      !isFocusableInteractive ||
      event.target !== event.currentTarget
    ) {
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      triggerHaptic("selection");
      event.currentTarget.click();
    }
  };

  return (
    <tr
      data-slot="table-row"
      data-selected={selected ? "" : undefined}
      data-interactive={isFocusableInteractive ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      aria-selected={ariaSelected ?? (selected ? true : undefined)}
      aria-disabled={ariaDisabled ?? (disabled ? true : undefined)}
      tabIndex={tabIndex ?? (isFocusableInteractive ? 0 : undefined)}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "transition-colors duration-(--duration-tap) motion-reduce:transition-none forced-colors:border-b forced-colors:border-[ButtonText]",
        isFocusableInteractive &&
          "cursor-pointer focus-ring outline-none active:bg-muted/50 hover-capable:hover:bg-muted/30",
        selected && "bg-primary/10 hover-capable:hover:bg-primary/15",
        disabled && "pointer-events-none opacity-55",
        className,
      )}
      {...props}
    />
  );
}

type TableHeadProps = Omit<ComponentProps<"th">, "align"> & {
  /** Logical horizontal alignment supporting both RTL and LTR. */
  align?: TableAlign;
  /** Pins this column to the start or end edge during horizontal scroll. */
  sticky?: TableStickyColumn;
  /** Renders an interactive sort button inside the header cell. */
  sortable?: boolean;
  /** Current sort direction for aria-sort and sort indicator icon. */
  sortDirection?: TableSortDirection;
  /** Callback fired when a sortable header button is activated. */
  onSort?: () => void;
};

function TableHead({
  className,
  align = "start",
  sticky,
  sortable = false,
  sortDirection = null,
  onSort,
  children,
  "aria-sort": ariaSort,
  ...props
}: TableHeadProps) {
  const { density } = useContext(TableContext);
  const resolvedAlign = align ?? "start";
  const resolvedAriaSort =
    ariaSort ??
    (sortDirection === "asc"
      ? "ascending"
      : sortDirection === "desc"
        ? "descending"
        : sortable
          ? "none"
          : undefined);

  const SortIcon =
    sortDirection === "asc"
      ? ChevronUpIcon
      : sortDirection === "desc"
        ? ChevronDownIcon
        : ChevronsUpDownIcon;

  return (
    <th
      data-slot="table-head"
      data-sticky={sticky}
      aria-sort={resolvedAriaSort}
      className={cn(
        "align-middle font-semibold whitespace-nowrap text-muted-foreground",
        HEAD_DENSITY_CLASSES[density],
        ALIGN_CLASSES[resolvedAlign],
        sticky && "sticky z-20 bg-card",
        sticky === "start" && "start-0",
        sticky === "end" && "end-0",
        className,
      )}
      {...props}
    >
      {sortable ? (
        <button
          type="button"
          onClick={() => {
            triggerHaptic("selection");
            onSort?.();
          }}
          {...iconAnimationProps()}
          className={cn(
            "inline-flex w-full pressable items-center gap-1 rounded-control font-semibold text-inherit focus-ring transition-colors duration-(--duration-tap) outline-none motion-reduce:transition-none pointer-coarse:min-h-touch hover-capable:hover:text-foreground",
            resolvedAlign === "center" && "justify-center",
            resolvedAlign === "end" && "justify-end",
          )}
        >
          <span>{children}</span>
          <SortIcon
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0",
              sortDirection ? "text-primary" : "text-muted-foreground",
            )}
          />
        </button>
      ) : (
        children
      )}
    </th>
  );
}

type TableCellProps = Omit<ComponentProps<"td">, "align"> & {
  /** Logical horizontal alignment supporting both RTL and LTR. */
  align?: TableAlign;
  /** Pins this column to the start or end edge during horizontal scroll. */
  sticky?: TableStickyColumn;
  /** Uses tabular numerals for numbers, prices, and counters. */
  numeric?: boolean;
  /** Allows cell text to wrap across multiple lines instead of staying on one line. */
  wrap?: boolean;
};

function TableCell({
  className,
  align = "start",
  sticky,
  numeric = false,
  wrap = false,
  ...props
}: TableCellProps) {
  const { density } = useContext(TableContext);
  const resolvedAlign = align ?? "start";

  return (
    <td
      data-slot="table-cell"
      data-sticky={sticky}
      className={cn(
        "align-middle text-foreground",
        wrap ? "whitespace-normal" : "whitespace-nowrap",
        CELL_DENSITY_CLASSES[density],
        ALIGN_CLASSES[resolvedAlign],
        sticky && STICKY_CELL_CLASSES[sticky],
        numeric && "tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("px-4 py-3 text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

type TableToolbarProps = ComponentProps<"div"> & {
  /** Leading toolbar content (search, filters, or selection count). */
  start?: ReactNode;
  /** Trailing toolbar actions (bulk buttons, export, or create). */
  end?: ReactNode;
};

function TableToolbar({
  className,
  start,
  end,
  children,
  ...props
}: TableToolbarProps) {
  return (
    <div
      data-slot="table-toolbar"
      className={cn(
        "flex min-h-10 flex-wrap items-center justify-between gap-group rounded-card bg-card px-4 py-3 shadow-raised",
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <div className="flex h-8 min-w-0 flex-1 items-center gap-group">
            {start}
          </div>
          <div className="flex h-8 shrink-0 items-center gap-group">{end}</div>
        </>
      )}
    </div>
  );
}

type TableEmptyProps = ComponentProps<"tr"> & {
  /** Number of columns to span across the table. */
  colSpan: number;
  /** Optional decorative icon shown above the empty state title. */
  icon?: ReactNode;
  /** Primary empty or error state heading. */
  title: ReactNode;
  /** Optional supporting explanation text. */
  description?: ReactNode;
  /** Optional action button (e.g. retry or create item). */
  action?: ReactNode;
};

function TableEmpty({
  className,
  colSpan,
  icon,
  title,
  description,
  action,
  ...props
}: TableEmptyProps) {
  return (
    <tr data-slot="table-empty" className={className} {...props}>
      <td colSpan={colSpan} className="px-4 py-12 text-center">
        <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
          {icon ? (
            <div
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full bg-muted/60 text-muted-foreground"
            >
              {icon}
            </div>
          ) : null}
          <p className="text-body font-semibold text-foreground">{title}</p>
          {description ? (
            <p className="text-footnote text-muted-foreground">{description}</p>
          ) : null}
          {action ? <div className="pt-2">{action}</div> : null}
        </div>
      </td>
    </tr>
  );
}

type TableLoadingProps = {
  /** Number of columns per skeleton row. */
  columns: number;
  /** Number of placeholder rows to render. */
  rows?: number;
};

function TableLoading({ columns, rows = 4 }: TableLoadingProps) {
  const { density } = useContext(TableContext);

  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} data-slot="table-loading" aria-hidden="true">
          {Array.from({ length: columns }).map((__, colIndex) => (
            <td key={colIndex} className={CELL_DENSITY_CLASSES[density]}>
              <Skeleton
                className={cn(
                  "h-4",
                  colIndex === 0
                    ? "w-24"
                    : colIndex === columns - 1
                      ? "ms-auto w-16"
                      : "w-full max-w-36",
                )}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

type TablePaginationProps = ComponentProps<"nav"> & {
  /** Current 1-based page number. */
  page: number;
  /** Total number of pages. */
  totalPages: number;
  /** Optional summary text shown at the start edge (e.g. total items). */
  summary?: ReactNode;
  /** Accessible label for the previous page button. */
  previousLabel?: string;
  /** Accessible label for the next page button. */
  nextLabel?: string;
  /** Locale for page numeral formatting. */
  locale?: string;
  /** Callback fired with the next 1-based page number. */
  onPageChange: (nextPage: number) => void;
};

function TablePagination({
  className,
  page,
  totalPages,
  summary,
  previousLabel = "صفحه قبل",
  nextLabel = "صفحه بعد",
  locale = "fa-IR",
  onPageChange,
  "aria-label": ariaLabel = "صفحه‌بندی جدول",
  ...props
}: TablePaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const canPrevious = page > 1;
  const canNext = page < safeTotalPages;

  return (
    <nav
      data-slot="table-pagination"
      aria-label={ariaLabel}
      className={cn(
        "flex flex-wrap items-center justify-between gap-group px-2 py-2 text-footnote text-muted-foreground",
        className,
      )}
      {...props}
    >
      <div className="min-w-0">{summary}</div>
      <div className="ms-auto flex items-center gap-group">
        <span className="tabular-nums">
          {page.toLocaleString(locale)} /{" "}
          {safeTotalPages.toLocaleString(locale)}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="subtle"
            size="icon-sm"
            disabled={!canPrevious}
            aria-label={previousLabel}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeftIcon
              aria-hidden="true"
              className="size-4 rtl:rotate-180"
            />
          </Button>
          <Button
            type="button"
            variant="subtle"
            size="icon-sm"
            disabled={!canNext}
            aria-label={nextLabel}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRightIcon
              aria-hidden="true"
              className="size-4 rtl:rotate-180"
            />
          </Button>
        </div>
      </div>
    </nav>
  );
}

type TableColumn<TData> = {
  /** Unique column identifier used for React keys and sorting state. */
  id: string;
  /** Header label or element. */
  header: ReactNode;
  /** Optional property key used as fallback cell content and default sort value. */
  accessorKey?: keyof TData;
  /** Custom cell renderer for full control over cell UI (avatars, badges, actions, etc.). */
  cell?: (row: TData, index: number) => ReactNode;
  /** Logical horizontal alignment supporting both RTL and LTR. */
  align?: TableAlign;
  /** Pins this column to the start or end edge during horizontal scroll. */
  sticky?: TableStickyColumn;
  /** Uses tabular numerals for numbers, prices, and counters. */
  numeric?: boolean;
  /** Allows cell text to wrap across multiple lines. */
  wrap?: boolean;
  /** Enables interactive sorting for this column. */
  sortable?: boolean;
  /** Custom value extractor used when sorting this column client-side. */
  sortValue?: (row: TData) => string | number | null | undefined;
  /** Optional classes applied to the column header cell. */
  headerClassName?: string;
  /** Optional classes applied to each body cell in this column. */
  cellClassName?: string;
};

type TableSortState = {
  columnId: string;
  direction: Exclude<TableSortDirection, null>;
} | null;

type DataTableProps<TData> = {
  /** Row records to render. */
  data: readonly TData[];
  /** Column definitions with optional custom cell renderers. */
  columns: readonly TableColumn<TData>[];
  /** Stable unique key extractor for each row. */
  getRowKey: (row: TData, index: number) => string;
  /** Visual surface variant for the table container. */
  variant?: VariantProps<typeof tableVariants>["variant"];
  /** Cell padding density across table headers and cells. */
  density?: TableDensity;
  /** Adds subtle alternating background tint to body rows. */
  striped?: boolean;
  /** Pins the table header to the top when containerClassName constrains height. */
  stickyHeader?: boolean;
  /** Optional classes applied to the inner table element. */
  className?: string;
  /** Optional classes applied to the horizontal scroll container. */
  containerClassName?: string;
  /** Renders skeleton rows and sets aria-busy. */
  loading?: boolean;
  /** Number of skeleton rows shown while loading. */
  loadingRows?: number;
  /** Empty state configuration rendered when data is empty and not loading. */
  emptyState?: Omit<TableEmptyProps, "colSpan">;
  /** Enables row selection checkboxes. */
  selectable?: boolean;
  /** Controlled selected row keys. */
  selectedKeys?: readonly string[];
  /** Initial selected row keys for uncontrolled mode. */
  defaultSelectedKeys?: readonly string[];
  /** Callback fired when selected row keys change. */
  onSelectionChange?: (keys: string[]) => void;
  /** Accessible label for the select-all checkbox. */
  selectAllLabel?: string;
  /** Accessible label builder for each row's checkbox. */
  selectRowLabel?: (row: TData, index: number) => string;
  /** Controlled sort state. */
  sort?: TableSortState;
  /** Initial sort state for uncontrolled mode. */
  defaultSort?: TableSortState;
  /** Callback fired when sort column or direction changes. */
  onSortChange?: (nextSort: TableSortState) => void;
  /** Optional click handler making body rows interactive. */
  onRowClick?: (row: TData, index: number) => void;
  /** Predicate disabling interaction and selection for specific rows. */
  isRowDisabled?: (row: TData, index: number) => boolean;
  /** Optional toolbar rendered cleanly inside the table card above the header. */
  toolbar?: ReactNode;
  /** Optional pagination configuration rendered cleanly at the bottom of the card. */
  pagination?: TablePaginationProps;
  /** Optional semantic table caption. */
  caption?: ReactNode;
};

function compareSortValues(
  a: string | number | null | undefined,
  b: string | number | null | undefined,
): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") {
    return a - b;
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

function renderDefaultCell<TData>(
  row: TData,
  column: TableColumn<TData>,
): ReactNode {
  if (!column.accessorKey) return null;
  const raw = row[column.accessorKey];
  if (raw === null || raw === undefined) return null;
  return String(raw);
}

function DataTable<TData>({
  data,
  columns,
  getRowKey,
  variant = "default",
  density = "default",
  striped = false,
  stickyHeader = false,
  className,
  containerClassName,
  loading = false,
  loadingRows = 4,
  emptyState,
  selectable = false,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  selectAllLabel = "انتخاب همه",
  selectRowLabel,
  sort,
  defaultSort = null,
  onSortChange,
  onRowClick,
  isRowDisabled,
  toolbar,
  pagination,
  caption,
}: DataTableProps<TData>) {
  const [uncontrolledKeys, setUncontrolledKeys] = useState<readonly string[]>(
    () => defaultSelectedKeys,
  );
  const [uncontrolledSort, setUncontrolledSort] =
    useState<TableSortState>(defaultSort);

  const activeSelectedKeys = selectedKeys ?? uncontrolledKeys;
  const activeSort = sort !== undefined ? sort : uncontrolledSort;

  const selectedSet = useMemo(
    () => new Set(activeSelectedKeys),
    [activeSelectedKeys],
  );

  const sortedData = useMemo(() => {
    if (!activeSort) return data;
    const targetCol = columns.find((col) => col.id === activeSort.columnId);
    if (!targetCol) return data;
    const extractValue = (row: TData) => {
      if (targetCol.sortValue) return targetCol.sortValue(row);
      if (!targetCol.accessorKey) return undefined;
      const val = row[targetCol.accessorKey];
      return typeof val === "string" || typeof val === "number"
        ? val
        : undefined;
    };
    const factor = activeSort.direction === "asc" ? 1 : -1;
    return [...data].sort(
      (a, b) => compareSortValues(extractValue(a), extractValue(b)) * factor,
    );
  }, [activeSort, columns, data]);

  const selectableRowKeys = useMemo(
    () =>
      sortedData.reduce<string[]>((acc, row, index) => {
        if (!isRowDisabled?.(row, index)) {
          acc.push(getRowKey(row, index));
        }
        return acc;
      }, []),
    [getRowKey, isRowDisabled, sortedData],
  );

  const selectedSelectableCount = selectableRowKeys.filter((key) =>
    selectedSet.has(key),
  ).length;
  const allSelected =
    selectableRowKeys.length > 0 &&
    selectedSelectableCount === selectableRowKeys.length;
  const someSelected = selectedSelectableCount > 0 && !allSelected;

  const updateSelection = (nextKeys: string[]) => {
    if (selectedKeys === undefined) {
      setUncontrolledKeys(nextKeys);
    }
    onSelectionChange?.(nextKeys);
  };

  const toggleAll = () => {
    // Only the rows on screen change; keys selected on other pages stay.
    const visible = new Set(selectableRowKeys);
    const others = activeSelectedKeys.filter((key) => !visible.has(key));
    updateSelection(allSelected ? others : [...others, ...selectableRowKeys]);
  };

  const toggleRow = (key: string) => {
    const nextKeys = selectedSet.has(key)
      ? activeSelectedKeys.filter((item) => item !== key)
      : [...activeSelectedKeys, key];
    updateSelection(nextKeys);
  };

  const handleSort = (columnId: string) => {
    const currentDir =
      activeSort?.columnId === columnId ? activeSort.direction : null;
    const nextDir: TableSortDirection =
      currentDir === "asc" ? "desc" : currentDir === "desc" ? null : "asc";
    const nextSort: TableSortState = nextDir
      ? { columnId, direction: nextDir }
      : null;
    if (sort === undefined) {
      setUncontrolledSort(nextSort);
    }
    onSortChange?.(nextSort);
  };

  const totalColumns = columns.length + (selectable ? 1 : 0);
  const hasShell = Boolean(toolbar || pagination);

  const tableContent = (
    <Table
      variant={hasShell ? "plain" : variant}
      density={density}
      striped={striped}
      stickyHeader={stickyHeader}
      loading={loading}
      containerClassName={containerClassName}
      className={className}
    >
      <TableHeader>
        <TableRow>
          {selectable ? (
            <TableHead className="w-12" align="center">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                disabled={selectableRowKeys.length === 0}
                onCheckedChange={toggleAll}
                aria-label={selectAllLabel}
              />
            </TableHead>
          ) : null}
          {columns.map((column) => (
            <TableHead
              key={column.id}
              align={column.align}
              sticky={column.sticky}
              sortable={column.sortable}
              sortDirection={
                activeSort?.columnId === column.id ? activeSort.direction : null
              }
              onSort={column.sortable ? () => handleSort(column.id) : undefined}
              className={column.headerClassName}
            >
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading ? (
          <TableLoading columns={totalColumns} rows={loadingRows} />
        ) : sortedData.length === 0 && emptyState ? (
          <TableEmpty colSpan={totalColumns} {...emptyState} />
        ) : (
          sortedData.map((row, index) => {
            const key = getRowKey(row, index);
            const rowDisabled = Boolean(isRowDisabled?.(row, index));
            const rowSelected = selectedSet.has(key);

            return (
              <TableRow
                key={key}
                selected={rowSelected}
                interactive={Boolean(onRowClick)}
                disabled={rowDisabled}
                onClick={
                  onRowClick
                    ? (event) => {
                        // A control in a cell (or in a menu portalled out of it) keeps its own click.
                        const target = event.target as Element;
                        const control = target.closest(ROW_CONTROLS);
                        if (!event.currentTarget.contains(target)) return;
                        if (control && control !== event.currentTarget) return;
                        onRowClick(row, index);
                      }
                    : undefined
                }
              >
                {selectable ? (
                  <TableCell
                    align="center"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <Checkbox
                      checked={rowSelected}
                      disabled={rowDisabled}
                      onCheckedChange={() => toggleRow(key)}
                      aria-label={
                        selectRowLabel
                          ? selectRowLabel(row, index)
                          : `${selectAllLabel} ${key}`
                      }
                    />
                  </TableCell>
                ) : null}
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    align={column.align}
                    sticky={column.sticky}
                    numeric={column.numeric}
                    wrap={column.wrap}
                    className={column.cellClassName}
                  >
                    {column.cell
                      ? column.cell(row, index)
                      : renderDefaultCell(row, column)}
                  </TableCell>
                ))}
              </TableRow>
            );
          })
        )}
      </TableBody>
      {caption ? <TableCaption>{caption}</TableCaption> : null}
    </Table>
  );

  if (!hasShell) {
    return tableContent;
  }

  return (
    <div
      data-slot="data-table"
      data-variant={variant ?? "default"}
      className={cn(
        "overflow-hidden rounded-card",
        variant === "glass"
          ? "border glass-flat border-glass-edge-light"
          : "bg-card shadow-raised",
      )}
    >
      {toolbar}
      {tableContent}
      {pagination ? (
        <TablePagination
          {...pagination}
          className={cn("bg-muted/20 px-4 py-3", pagination.className)}
        />
      ) : null}
    </div>
  );
}

export {
  DataTable,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableLoading,
  TablePagination,
  TableRow,
  TableToolbar,
  tableVariants,
  type DataTableProps,
  type TableAlign,
  type TableCellProps,
  type TableColumn,
  type TableDensity,
  type TableEmptyProps,
  type TableHeadProps,
  type TableLoadingProps,
  type TablePaginationProps,
  type TableProps,
  type TableRowProps,
  type TableSortDirection,
  type TableSortState,
  type TableStickyColumn,
  type TableToolbarProps,
};
