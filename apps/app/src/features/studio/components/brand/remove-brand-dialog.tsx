import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@perpix/ui/components/alert-dialog";
import { useAppTranslate } from "@/shared/hooks";

interface RemoveBrandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

/** Confirms deleting the account brand kit so a mis-tap cannot wipe logo and colors. */
export function RemoveBrandDialog({
  open,
  onOpenChange,
  onConfirm,
}: RemoveBrandDialogProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{key("removeConfirmTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {key("removeConfirmBody")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{key("removeCancel")}</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>
            {key("removeConfirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
