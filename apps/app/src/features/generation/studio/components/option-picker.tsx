import { useState, type ReactNode } from "react";
import { ChevronDownIcon, XIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerDescription,
  ResponsivePickerHeader,
  ResponsivePickerTitle,
  ResponsivePickerTrigger,
} from "@perpix/ui/components/responsive-picker";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";

interface StudioPickerProps {
  /** What is chosen here; also the title of the panel. */
  label: string;
  /** The current choice, shown on the chip. */
  value: ReactNode;
  /** The current choice in words, for the accessible name. */
  valueText: string;
  icon?: ReactNode;
  description?: string;
  disabled?: boolean;
  testId?: string;
  onOpenChange?: (open: boolean) => void;
  children: (close: () => void) => ReactNode;
  contentClassName?: string;
}

/** One chip of the composer: it shows the current choice and opens the panel that changes it. */
export function StudioPicker({
  label,
  value,
  valueText,
  icon,
  description,
  disabled,
  testId,
  onOpenChange,
  children,
  contentClassName,
}: StudioPickerProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const change = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  return (
    <ResponsivePicker open={open && !disabled} onOpenChange={change}>
      <ResponsivePickerTrigger
        disabled={disabled}
        aria-label={`${label}: ${valueText}`}
        data-testid={testId}
        render={
          <Button
            type="button"
            variant="outline"
            className="max-w-56 min-w-touch text-subhead font-medium"
          />
        }
      >
        {icon}
        <span className="min-w-0 truncate">{value}</span>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 text-muted-foreground"
        />
      </ResponsivePickerTrigger>
      <ResponsivePickerContent
        side="top"
        align="start"
        className={cn(
          "flex flex-col gap-group overflow-hidden md:max-h-[min(36rem,var(--available-height))] md:w-96",
          contentClassName,
        )}
      >
        <ResponsivePickerHeader className="flex-row items-start justify-between gap-group">
          <div className="min-w-0">
            <ResponsivePickerTitle className="text-headline">
              {label}
            </ResponsivePickerTitle>
            {description ? (
              <ResponsivePickerDescription>
                {description}
              </ResponsivePickerDescription>
            ) : null}
          </div>
          <ResponsivePickerClose
            render={<Button variant="plain" size="icon-sm" />}
            aria-label={t("common.close")}
          >
            <XIcon aria-hidden="true" />
          </ResponsivePickerClose>
        </ResponsivePickerHeader>
        <ResponsivePickerBody className="overflow-y-auto overscroll-contain px-1">
          {children(() => change(false))}
        </ResponsivePickerBody>
      </ResponsivePickerContent>
    </ResponsivePicker>
  );
}
