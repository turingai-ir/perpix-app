import {
  createContext,
  useContext,
  type ComponentProps,
  type ReactNode,
} from "react";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { XIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/shared/ui/drawer";
import { useIsMobile } from "@/shared/hooks/use-mobile";

const WalletChargeMobileContext = createContext(false);

type WalletChargeTextProps = Pick<
  ComponentProps<"h2">,
  "className" | "children"
>;

export function WalletChargeTitle(props: WalletChargeTextProps) {
  const mobile = useContext(WalletChargeMobileContext);
  return mobile ? <DrawerTitle {...props} /> : <DialogTitle {...props} />;
}

export function WalletChargeDescription(props: WalletChargeTextProps) {
  const mobile = useContext(WalletChargeMobileContext);
  return mobile ? (
    <DrawerDescription {...props} />
  ) : (
    <DialogDescription {...props} />
  );
}

type WalletChargeSurfaceProps = {
  children: ReactNode;
  closeLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function WalletChargeSurface({
  children,
  closeLabel,
  open,
  onOpenChange,
}: WalletChargeSurfaceProps) {
  const mobile = useIsMobile();
  const Root = mobile ? Drawer : Dialog;
  const Content = mobile ? DrawerContent : DialogContent;

  return (
    <WalletChargeMobileContext value={mobile}>
      <Root open={open} onOpenChange={onOpenChange}>
        <Content className="flex max-h-[90dvh] flex-col overflow-hidden border-border bg-popover p-0 shadow-2xl sm:max-w-lg">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={closeLabel}
            className="absolute end-3 top-3 z-10 size-11 rounded-full transition-transform duration-150 active:scale-[0.96]"
            onClick={() => onOpenChange(false)}
          >
            <XIcon aria-hidden="true" />
          </Button>
          <ScrollArea
            className="flex min-h-0 flex-1 flex-col"
            viewportClassName="h-auto min-h-0 flex-1"
          >
            <div className="px-5 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:px-6 sm:pb-6">
              {children}
            </div>
          </ScrollArea>
        </Content>
      </Root>
    </WalletChargeMobileContext>
  );
}
