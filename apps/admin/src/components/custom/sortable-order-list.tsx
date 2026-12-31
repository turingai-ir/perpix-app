import { useState, type ReactNode } from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  GripVerticalIcon,
} from "@animateicons/react/lucide";
import { SelectField } from "@perpix/ui/components/select";
import { Button } from "@perpix/ui/components/button";
import { cn } from "@/lib/utils";

export interface SortableOrderListProps<T> {
  items: readonly T[];
  keyExtractor: (item: T) => string;
  onChange: (nextItems: T[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
  disabled?: boolean;
  emptyMessage?: string;
  className?: string;
}

const faNumber = (num: number) => new Intl.NumberFormat("fa-IR").format(num);

function reorderList<T>(list: readonly T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= list.length ||
    to >= list.length
  ) {
    return [...list];
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) {
    next.splice(to, 0, moved);
  }
  return next;
}

/**
 * Reusable priority/order list supporting drag-and-drop, step up/down buttons,
 * and direct rank selection for longer lists.
 */
export function SortableOrderList<T>({
  items,
  keyExtractor,
  onChange,
  renderItem,
  disabled = false,
  emptyMessage = "موردی برای مرتب‌سازی وجود ندارد.",
  className,
}: SortableOrderListProps<T>) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-body text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  const positionOptions = items.map((_, idx) => ({
    value: String(idx),
    label: `رتبه ${faNumber(idx + 1)}`,
  }));

  return (
    <ol className={cn("space-y-2", className)}>
      {items.map((item, index) => {
        const key = keyExtractor(item);
        const isDragging = dragIndex === index;
        const isDragOver = overIndex === index && dragIndex !== index;

        return (
          // Dragging is a shortcut for the pointer: the position select does the same from the keyboard.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
          <li
            key={key}
            draggable={!disabled}
            onDragStart={(e) => {
              if (disabled) return;
              setDragIndex(index);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", String(index));
            }}
            onDragOver={(e) => {
              if (disabled || dragIndex === null) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              if (overIndex !== index) setOverIndex(index);
            }}
            onDrop={(e) => {
              if (disabled || dragIndex === null) return;
              e.preventDefault();
              const next = reorderList(items, dragIndex, index);
              setDragIndex(null);
              setOverIndex(null);
              onChange(next);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setOverIndex(null);
            }}
            className={cn(
              "flex flex-wrap items-center gap-2 rounded-card glass-flat p-3 transition-colors",
              !disabled && "cursor-grab active:cursor-grabbing",
              isDragging && "opacity-50",
              isDragOver &&
                "border-primary bg-primary/5 ring-2 ring-primary/30",
            )}
          >
            <GripVerticalIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground/70"
            />

            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-footnote font-bold tabular-nums",
                index === 0
                  ? "bg-primary/15 text-primary"
                  : "bg-muted text-muted-foreground",
              )}
              title={
                index === 0 ? "بالاترین اولویت" : `اولویت ${faNumber(index + 1)}`
              }
            >
              {faNumber(index + 1)}
            </span>

            <div className="min-w-0 flex-1 basis-48">
              {renderItem(item, index)}
            </div>

            <div className="ms-auto flex shrink-0 items-center gap-1">
              {items.length > 2 && (
                <SelectField
                  aria-label={`جایگاه مورد ${faNumber(index + 1)}`}
                  value={String(index)}
                  disabled={disabled}
                  onValueChange={(val) => {
                    if (val === null) return;
                    const target = Number(val);
                    if (!Number.isNaN(target) && target !== index) {
                      onChange(reorderList(items, index, target));
                    }
                  }}
                  options={positionOptions}
                  className="w-24"

                  popupVariant="flat"
                />
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="انتقال به بالا"
                disabled={index === 0 || disabled}
                onClick={() => onChange(reorderList(items, index, index - 1))}
              >
                <ArrowUpIcon className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="انتقال به پایین"
                disabled={index === items.length - 1 || disabled}
                onClick={() => onChange(reorderList(items, index, index + 1))}
              >
                <ArrowDownIcon className="size-4" />
              </Button>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
