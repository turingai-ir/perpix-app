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
import { useBackDismiss } from "@/shared/hooks/use-back-dismiss";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  hint: string;
  cancel: string;
  confirm: string;
  onCancel: () => void;
  onConfirm: () => void;
  /** Back is the same as cancelling; off for a question that has to be answered. */
  dismissible?: boolean;
  /** Nothing is lost by it, so it is not shown as a danger. */
  harmless?: boolean;
}

/** Asks before something recorded is thrown away or left. */
export function ConfirmDialog({
  open,
  title,
  hint,
  cancel,
  confirm,
  onCancel,
  onConfirm,
  dismissible = true,
  harmless = false,
}: ConfirmDialogProps) {
  useBackDismiss(open, () => {
    if (dismissible) onCancel();
  });
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && dismissible) onCancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{hint}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          {dismissible ? (
            <>
              <AlertDialogCancel onClick={onCancel}>{cancel}</AlertDialogCancel>
              <AlertDialogAction
                variant={harmless ? "tinted" : "destructive"}
                onClick={onConfirm}
              >
                {confirm}
              </AlertDialogAction>
            </>
          ) : (
            // Nobody asked to throw anything away here, so keeping it is the main answer.
            <>
              <AlertDialogAction
                variant="ghost"
                className="text-destructive"
                onClick={onConfirm}
              >
                {confirm}
              </AlertDialogAction>
              <AlertDialogCancel variant="tinted" onClick={onCancel}>
                {cancel}
              </AlertDialogCancel>
            </>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
