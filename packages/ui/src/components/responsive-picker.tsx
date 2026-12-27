import {
  createContext,
  use,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  type PopoverCloseProps,
  type PopoverContentProps,
  type PopoverDescriptionProps,
  type PopoverTitleProps,
  type PopoverTriggerProps,
} from "@perpix/ui/components/popover";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetCloseProps,
  type SheetDetent,
  type SheetTriggerProps,
} from "@perpix/ui/components/sheet";
import { cn } from "@perpix/ui/lib/utils";

const DESKTOP_MEDIA_QUERY = "(min-width: 48rem)";

type ResponsivePickerMode = "popover" | "sheet";
type ResponsivePickerVariant = "glass" | "flat";

const ResponsivePickerContext = createContext<ResponsivePickerMode | null>(
  null,
);

function useResponsivePickerMode(): ResponsivePickerMode {
  const mode = use(ResponsivePickerContext);
  if (!mode) {
    throw new Error(
      "ResponsivePicker components must be used within <ResponsivePicker>.",
    );
  }
  return mode;
}

function subscribeDesktopMedia(onStoreChange: () => void) {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return () => {};
  }
  const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

function getDesktopSnapshot() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

type ResponsivePickerProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onOpenChangeComplete?: (open: boolean) => void;
  modal?: boolean | "trap-focus";
  children?: ReactNode;
};

function ResponsivePicker({
  open,
  defaultOpen,
  onOpenChange,
  onOpenChangeComplete,
  modal,
  children,
}: ResponsivePickerProps) {
  const isDesktop = useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopSnapshot,
    getServerSnapshot,
  );
  const mode: ResponsivePickerMode = isDesktop ? "popover" : "sheet";

  return (
    <ResponsivePickerContext value={mode}>
      {mode === "popover" ? (
        <Popover
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          modal={modal}
        >
          {children}
        </Popover>
      ) : (
        <Sheet
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          modal={modal}
        >
          {children}
        </Sheet>
      )}
    </ResponsivePickerContext>
  );
}

type ResponsivePickerTriggerProps = Omit<
  PopoverTriggerProps,
  "handle" | "payload" | "openOnHover" | "delay" | "closeDelay"
> &
  Pick<SheetTriggerProps, "render">;

function ResponsivePickerTrigger(props: ResponsivePickerTriggerProps) {
  const mode = useResponsivePickerMode();

  if (mode === "popover") {
    return <PopoverTrigger data-slot="responsive-picker-trigger" {...props} />;
  }
  return <SheetTrigger data-slot="responsive-picker-trigger" {...props} />;
}

type ResponsivePickerContentProps = Omit<
  PopoverContentProps,
  "variant" | "className" | "style" | "children" | "closeLabel" | "render"
> & {
  variant?: ResponsivePickerVariant;
  /** Accessible, localized label for the close button; omit to hide it. */
  closeLabel?: string;
  /** Whether the page behind the mobile bottom sheet is dimmed. Defaults to true. */
  scrim?: boolean;
  /** Height preset for the mobile bottom sheet. Defaults to "partial". */
  detent?: SheetDetent;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

function ResponsivePickerContent({
  className,
  children,
  variant = "glass",
  side = "bottom",
  align = "center",
  sideOffset = 8,
  alignOffset = 0,
  collisionPadding = 12,
  anchor,
  closeLabel,
  scrim = true,
  detent = "partial",
  ...props
}: ResponsivePickerContentProps) {
  const mode = useResponsivePickerMode();
  const resolvedVariant = variant ?? "glass";

  if (mode === "popover") {
    return (
      <PopoverContent
        data-slot="responsive-picker-content"
        data-mode="popover"
        variant={resolvedVariant}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        anchor={anchor}
        closeLabel={closeLabel}
        className={cn(
          "rounded-overlay",
          // With a body, only the body scrolls. A second scroller around it would leave the wheel without effect.
          // Direct children only: the body is a scroll area of its own.
          "[&:has([data-slot=responsive-picker-body])>[data-slot=scroll-area]>[data-slot=scroll-area-viewport]]:flex [&:has([data-slot=responsive-picker-body])>[data-slot=scroll-area]>[data-slot=scroll-area-viewport]]:flex-col [&:has([data-slot=responsive-picker-body])>[data-slot=scroll-area]>[data-slot=scroll-area-viewport]>[data-slot=scroll-area-content]]:flex [&:has([data-slot=responsive-picker-body])>[data-slot=scroll-area]>[data-slot=scroll-area-viewport]>[data-slot=scroll-area-content]]:min-h-0 [&:has([data-slot=responsive-picker-body])>[data-slot=scroll-area]>[data-slot=scroll-area-viewport]>[data-slot=scroll-area-content]]:flex-1 [&:has([data-slot=responsive-picker-body])>[data-slot=scroll-area]>[data-slot=scroll-area-viewport]>[data-slot=scroll-area-content]]:flex-col [&:has([data-slot=responsive-picker-body])>[data-slot=scroll-area]>[data-slot=scroll-area-viewport]>[data-slot=scroll-area-content]]:gap-group",
          className,
        )}
        {...props}
      >
        {children}
      </PopoverContent>
    );
  }

  return (
    <SheetContent
      data-slot="responsive-picker-content"
      data-mode="sheet"
      variant={resolvedVariant}
      side="bottom"
      detent={detent}
      scrim={scrim}
      closeLabel={closeLabel}
      className={cn(
        "has-[[data-slot=responsive-picker-body]]:overflow-hidden",
        className,
      )}
      {...props}
    >
      {children}
    </SheetContent>
  );
}

type ResponsivePickerHeaderProps = ComponentProps<"div">;

function ResponsivePickerHeader({
  className,
  ...props
}: ResponsivePickerHeaderProps) {
  const mode = useResponsivePickerMode();

  if (mode === "popover") {
    return (
      <div
        data-slot="responsive-picker-header"
        className={cn("flex shrink-0 flex-col gap-group", className)}
        {...props}
      />
    );
  }

  return (
    <SheetHeader
      data-slot="responsive-picker-header"
      className={cn(
        "[[data-slot=responsive-picker-content]:has(>[data-slot=sheet-close])_&]:ps-10 pointer-coarse:[[data-slot=responsive-picker-content][data-side=bottom]:has(>[data-slot=sheet-close])_&]:ps-0",
        className,
      )}
      {...props}
    />
  );
}

type ResponsivePickerTitleProps = Omit<PopoverTitleProps, "render"> &
  Omit<ComponentProps<typeof SheetTitle>, "render">;

function ResponsivePickerTitle({
  className,
  ...props
}: ResponsivePickerTitleProps) {
  const mode = useResponsivePickerMode();

  if (mode === "popover") {
    return (
      <PopoverTitle
        data-slot="responsive-picker-title"
        className={className}
        {...props}
      />
    );
  }

  return (
    <SheetTitle
      data-slot="responsive-picker-title"
      className={className}
      {...props}
    />
  );
}

type ResponsivePickerDescriptionProps = Omit<
  PopoverDescriptionProps,
  "render"
> &
  Omit<ComponentProps<typeof SheetDescription>, "render">;

function ResponsivePickerDescription({
  className,
  ...props
}: ResponsivePickerDescriptionProps) {
  const mode = useResponsivePickerMode();

  if (mode === "popover") {
    return (
      <PopoverDescription
        data-slot="responsive-picker-description"
        className={className}
        {...props}
      />
    );
  }

  return (
    <SheetDescription
      data-slot="responsive-picker-description"
      className={className}
      {...props}
    />
  );
}

type ResponsivePickerBodyProps = ComponentProps<"div">;

/** The part that scrolls, with the scrollbar of the kit. Lay the content out in an element of its own inside it. */
function ResponsivePickerBody({
  className,
  ...props
}: ResponsivePickerBodyProps) {
  const mode = useResponsivePickerMode();

  if (mode === "popover") {
    return (
      <ScrollArea
        data-slot="responsive-picker-body"
        overscroll="contain"
        className={cn("flex min-h-0 flex-1 flex-col", className)}
        // Room for the focus ring, and at the end for the scrollbar beside the content.
        viewportClassName="h-auto min-h-0 flex-1 py-1 ps-1 pe-3"
        {...props}
      />
    );
  }

  return (
    <SheetBody
      data-slot="responsive-picker-body"
      className={className}
      {...props}
    />
  );
}

type ResponsivePickerFooterProps = ComponentProps<"div">;

function ResponsivePickerFooter({
  className,
  ...props
}: ResponsivePickerFooterProps) {
  const mode = useResponsivePickerMode();

  if (mode === "popover") {
    return (
      <div
        data-slot="responsive-picker-footer"
        className={cn(
          "mt-auto flex shrink-0 items-center justify-end gap-group pt-2",
          className,
        )}
        {...props}
      />
    );
  }

  return (
    <SheetFooter
      data-slot="responsive-picker-footer"
      className={className}
      {...props}
    />
  );
}

type ResponsivePickerCloseProps = PopoverCloseProps & SheetCloseProps;

function ResponsivePickerClose(props: ResponsivePickerCloseProps) {
  const mode = useResponsivePickerMode();

  if (mode === "popover") {
    return <PopoverClose data-slot="responsive-picker-close" {...props} />;
  }

  return <SheetClose data-slot="responsive-picker-close" {...props} />;
}

export {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerDescription,
  ResponsivePickerFooter,
  ResponsivePickerHeader,
  ResponsivePickerTitle,
  ResponsivePickerTrigger,
  type ResponsivePickerBodyProps,
  type ResponsivePickerCloseProps,
  type ResponsivePickerContentProps,
  type ResponsivePickerDescriptionProps,
  type ResponsivePickerFooterProps,
  type ResponsivePickerHeaderProps,
  type ResponsivePickerMode,
  type ResponsivePickerProps,
  type ResponsivePickerTitleProps,
  type ResponsivePickerTriggerProps,
  type ResponsivePickerVariant,
};
