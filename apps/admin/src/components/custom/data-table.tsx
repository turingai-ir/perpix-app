import * as React from "react";
import {
  CircleAlertIcon,
  InboxIcon,
  RefreshCwIcon,
  ShieldAlertIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { SelectField } from "@perpix/ui/components/select";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableLoading,
  TablePagination,
  TableRow,
} from "@perpix/ui/components/table";
import { cn } from "@/lib/utils";
import { useAppTranslate } from "@/hooks";

export interface DataTableColumn<T> {
  id: string;
  header: React.ReactNode;
  cell: (item: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
}

export interface DataTablePagination {
  page: number;
  limit: number;
  totalCount: number;
  hasNext?: boolean;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data?: readonly T[];
  isLoading?: boolean;
  isError?: boolean;
  isForbidden?: boolean;
  errorMessage?: string;
  emptyMessage?: string;
  onRetry?: () => void;
  keyExtractor: (item: T, index: number) => string;
  pagination?: DataTablePagination;
  className?: string;
}

const faNumber = (num: number) => new Intl.NumberFormat("fa-IR").format(num);

export function DataTable<T>({
  columns,
  data,
  isLoading,
  isError,
  isForbidden,
  errorMessage,
  emptyMessage,
  onRetry,
  keyExtractor,
  pagination,
  className,
}: DataTableProps<T>) {
  const { t } = useAppTranslate();

  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.totalCount / pagination.limit))
    : 1;

  const currentStart = pagination
    ? Math.min(
        (pagination.page - 1) * pagination.limit + 1,
        pagination.totalCount,
      )
    : 1;

  const currentEnd = pagination
    ? Math.min(pagination.page * pagination.limit, pagination.totalCount)
    : (data?.length ?? 0);

  const isReady = !isLoading && !isError && !isForbidden;
  const message = (
    icon: React.ReactNode,
    title: string,
    description?: string,
    action?: React.ReactNode,
  ) => (
    <TableEmpty
      colSpan={columns.length}
      icon={icon}
      title={title}
      description={description}
      action={action}
    />
  );

  const renderBody = () => {
    if (isLoading) return <TableLoading columns={columns.length} rows={6} />;
    if (isForbidden)
      return message(
        <ShieldAlertIcon />,
        t("common.fetchErrors.forbidden", { defaultValue: "عدم دسترسی" }),
        t("common.table.forbiddenHint", {
          defaultValue: "شما مجوزهای لازم برای مشاهده این اطلاعات را ندارید.",
        }),
      );
    if (isError)
      return message(
        <CircleAlertIcon />,
        errorMessage ||
          t("common.table.error", { defaultValue: "خطا در دریافت اطلاعات" }),
        undefined,
        onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCwIcon aria-hidden="true" />
            {t("common.table.retry", { defaultValue: "تلاش دوباره" })}
          </Button>
        ) : undefined,
      );
    if (!data?.length)
      return message(
        <InboxIcon />,
        emptyMessage ||
          t("common.table.empty", {
            defaultValue: "موردی برای نمایش وجود ندارد",
          }),
      );
    return data.map((item, idx) => (
      <TableRow key={keyExtractor(item, idx)}>
        {columns.map((col) => (
          <TableCell key={col.id} className={col.className}>
            {col.cell(item, idx)}
          </TableCell>
        ))}
      </TableRow>
    ));
  };

  return (
    <Card padding="none" className={cn("gap-0 overflow-hidden", className)}>
      <Table variant="plain" density="compact" aria-busy={isLoading}>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col.id} className={col.headerClassName}>
                {col.header || (
                  // The actions column has no visible title.
                  <span className="sr-only">
                    {t("common.table.actions", { defaultValue: "عملیات" })}
                  </span>
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{renderBody()}</TableBody>
      </Table>

      {pagination && pagination.totalCount > 0 && isReady ? (
        <TablePagination
          className="border-t border-border px-4"
          page={pagination.page}
          totalPages={totalPages}
          onPageChange={pagination.onPageChange}
          previousLabel={t("common.table.prevPage", {
            defaultValue: "صفحه قبل",
          })}
          nextLabel={t("common.table.nextPage", { defaultValue: "صفحه بعد" })}
          summary={
            <div className="flex flex-wrap items-center gap-x-block gap-y-group">
              <span>
                {t("common.table.showingItems", {
                  from: faNumber(currentStart),
                  to: faNumber(currentEnd),
                  total: faNumber(pagination.totalCount),
                  defaultValue: `نمایش ${faNumber(currentStart)} تا ${faNumber(currentEnd)} از ${faNumber(pagination.totalCount)} مورد`,
                })}
              </span>
              {pagination.onLimitChange ? (
                <span className="flex items-center gap-group">
                  {t("common.table.perPage", {
                    defaultValue: "تعداد در صفحه:",
                  })}
                  <SelectField
                    aria-label={t("common.table.perPageLabel", {
                      defaultValue: "تعداد در صفحه",
                    })}
                    value={String(pagination.limit)}
                    onValueChange={(val) => {
                      if (val) pagination.onLimitChange?.(Number(val));
                    }}
                    options={(pagination.limitOptions || [10, 20, 50, 100]).map(
                      (size) => ({
                        value: String(size),
                        label: faNumber(size),
                      }),
                    )}
                    className="w-20"
                    popupVariant="flat"
                  />
                </span>
              ) : null}
            </div>
          }
        />
      ) : null}
    </Card>
  );
}
